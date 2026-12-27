import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT_DIR = resolve(import.meta.dirname, "../..");
const CONTRACT_JSON_PATH = join(ROOT_DIR, "src/server/db/contract.json");
const MIGRATIONS_APP_DIR = join(ROOT_DIR, "migrations/app");
const SNAPSHOTS_DIR = join(ROOT_DIR, "migrations/snapshots");
const DB_REF_PATH = join(MIGRATIONS_APP_DIR, "refs/db.json");
const PROD_REF_PATH = join(MIGRATIONS_APP_DIR, "refs/production.json");

interface ContractJson {
  storage?: {
    storageHash?: string;
  };
}

interface MigrationManifest {
  formatVersion?: number;
  from?: string | null;
  to?: string;
  migrationHash?: string;
}

interface RefJson {
  hash?: string;
  policies?: {
    change?: string[];
    dataProtection?: {
      dataLoss?: string;
      accessWidening?: string;
    };
  };
}

const readJson = <T>(filePath: string): T =>
  JSON.parse(readFileSync(filePath, "utf8")) as T;

const listMigrationDirs = (): string[] => {
  if (!existsSync(MIGRATIONS_APP_DIR)) {
    return [];
  }
  return readdirSync(MIGRATIONS_APP_DIR)
    .filter((entry) => entry !== "refs")
    .filter((entry) => statSync(join(MIGRATIONS_APP_DIR, entry)).isDirectory())
    .sort();
};

const readContractHash = (): string => {
  const contract = readJson<ContractJson>(CONTRACT_JSON_PATH);
  const hash = contract.storage?.storageHash;
  expect(
    hash,
    "src/server/db/contract.json deve conter storage.storageHash (rode `pnpm db:emit`).",
  ).toBeTruthy();
  return hash as string;
};

describe("Prisma 8 migrations history (contributor guardrails)", () => {
  it("keeps a complete migration package with valid snapshots for every entry in migrations/app/", () => {
    const dirs = listMigrationDirs();
    expect(
      dirs.length,
      "Nenhuma migration encontrada em migrations/app/. Use `pnpm db:plan -- --name <descricao>`.",
    ).toBeGreaterThan(0);

    const manifests = dirs.map((dir) => {
      const dirPath = join(MIGRATIONS_APP_DIR, dir);
      for (const fileName of ["migration.json", "ops.json", "migration.ts"]) {
        expect(
          existsSync(join(dirPath, fileName)),
          `Migration "${dir}" está incompleta: falta "${fileName}".`,
        ).toBe(true);
      }

      const manifest = readJson<MigrationManifest>(
        join(dirPath, "migration.json"),
      );
      expect(
        manifest.to,
        `Migration "${dir}/migration.json" precisa definir o hash "to".`,
      ).toBeTruthy();
      expect(
        manifest.migrationHash,
        `Migration "${dir}/migration.json" precisa definir "migrationHash".`,
      ).toBeTruthy();

      return { dir, manifest };
    });

    const knownTargets = new Set(
      manifests.map(({ manifest }) => manifest.to as string),
    );

    for (const { dir, manifest } of manifests) {
      const toHash = manifest.to as string;
      const toSnapshotPath = join(SNAPSHOTS_DIR, toHash, "contract.json");
      expect(
        existsSync(toSnapshotPath),
        `Snapshot de destino ausente para "${dir}": ${toSnapshotPath}`,
      ).toBe(true);
      expect(readJson<ContractJson>(toSnapshotPath).storage?.storageHash).toBe(
        toHash,
      );

      if (manifest.from !== null && manifest.from !== undefined) {
        expect(
          knownTargets.has(manifest.from),
          `Migration "${dir}" referencia um hash "from" (${manifest.from}) que não existe no grafo em migrations/app/.`,
        ).toBe(true);

        const fromSnapshotPath = join(
          SNAPSHOTS_DIR,
          manifest.from,
          "contract.json",
        );
        expect(
          existsSync(fromSnapshotPath),
          `Snapshot de origem ausente para "${dir}": ${fromSnapshotPath}`,
        ).toBe(true);
      }
    }
  });

  it("matches the emitted contract.json with a migration in migrations/app/ and refs/db.json", () => {
    const contractHash = readContractHash();
    const dirs = listMigrationDirs();
    const targets = new Set(
      dirs.map(
        (dir) =>
          readJson<MigrationManifest>(
            join(MIGRATIONS_APP_DIR, dir, "migration.json"),
          ).to,
      ),
    );

    expect(
      targets.has(contractHash),
      `O contrato atual (${contractHash}) não possui migration em migrations/app/. Rode \`pnpm db:plan -- --name <descricao>\` e \`pnpm db:migrate\` antes de abrir o PR (não use apenas \`pnpm db:update\`).`,
    ).toBe(true);

    expect(
      existsSync(DB_REF_PATH),
      "migrations/app/refs/db.json está ausente.",
    ).toBe(true);

    const dbRef = readJson<RefJson>(DB_REF_PATH);
    expect(
      dbRef.hash,
      `migrations/app/refs/db.json (${dbRef.hash}) está dessincronizado do contrato atual (${contractHash}). Rode \`pnpm db:migrate\` no banco local (ou \`pnpm exec prisma migration ref set db ${contractHash}\`) e faça commit do arquivo.`,
    ).toBe(contractHash);
  });

  it("protects migrations/app/refs/production.json with a valid graph hash and migrate-only policy", () => {
    expect(
      existsSync(PROD_REF_PATH),
      "migrations/app/refs/production.json está ausente.",
    ).toBe(true);

    const dirs = listMigrationDirs();
    const targets = new Set(
      dirs.map(
        (dir) =>
          readJson<MigrationManifest>(
            join(MIGRATIONS_APP_DIR, dir, "migration.json"),
          ).to,
      ),
    );

    const prodRef = readJson<RefJson>(PROD_REF_PATH);
    expect(
      prodRef.hash && targets.has(prodRef.hash),
      `migrations/app/refs/production.json (${prodRef.hash}) precisa apontar para um hash válido em migrations/app/.`,
    ).toBe(true);

    expect(
      prodRef.policies?.change,
      "migrations/app/refs/production.json deve manter policies.change = ['migrate'] (nunca permitir reconcile/db update em produção).",
    ).toEqual(["migrate"]);

    expect(
      prodRef.policies?.dataProtection?.dataLoss,
      "migrations/app/refs/production.json não pode usar data-loss-permitted.",
    ).not.toBe("data-loss-permitted");

    expect(
      prodRef.policies?.dataProtection?.accessWidening,
      "migrations/app/refs/production.json não pode usar access-widening-permitted.",
    ).not.toBe("access-widening-permitted");
  });
});
