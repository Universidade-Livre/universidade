#!/usr/bin/env node

import { config as loadEnv } from "dotenv";
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";

const DEFAULT_LOCAL_DATABASE_URL = "postgresql://ubl:ubl@localhost:5433/ubl";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

const rootDir = process.cwd();
const envPath = resolve(rootDir, ".env");
const envExamplePath = resolve(rootDir, ".env.example");
const seedSqlPath = resolve(rootDir, "src/server/db/seed.sql");

const run = (command, label) => {
  console.log(`\n→ ${label}`);
  execSync(command, { stdio: "inherit", cwd: rootDir });
};

const ensureEnvFile = () => {
  if (existsSync(envPath)) {
    console.log("✔ Arquivo .env já existe (mantido sem alterações).");
    return;
  }

  if (!existsSync(envExamplePath)) {
    console.error("✖ Arquivo .env.example não encontrado na raiz do projeto.");
    process.exit(1);
  }

  copyFileSync(envExamplePath, envPath);
  console.log("✔ Arquivo .env criado a partir de .env.example.");
};

const ensureDockerRunning = () => {
  try {
    execSync("docker info", { stdio: "ignore" });
  } catch {
    console.error(
      "✖ Docker não está em execução. Inicie o Docker Desktop / Docker Engine e rode `pnpm setup` novamente.",
    );
    process.exit(1);
  }
};

const assertLocalDatabaseUrl = () => {
  const connectionString =
    process.env.DATABASE_URL || DEFAULT_LOCAL_DATABASE_URL;
  let host;
  try {
    host = new URL(connectionString).hostname.toLowerCase();
  } catch {
    console.error("✖ DATABASE_URL inválida no arquivo .env.");
    process.exit(1);
  }

  if (!LOCAL_HOSTS.has(host)) {
    console.error(
      `✖ \`pnpm setup\` só pode rodar contra o PostgreSQL local (localhost/127.0.0.1). Host detectado em DATABASE_URL: "${host}".`,
    );
    console.error(
      "  Ajuste DATABASE_URL no .env para postgresql://ubl:ubl@localhost:5433/ubl antes de rodar o setup.",
    );
    process.exit(1);
  }

  return connectionString;
};

const seedDatabaseIfEmpty = async (connectionString) => {
  if (!existsSync(seedSqlPath)) {
    return;
  }

  const pool = new pg.Pool({ connectionString });
  try {
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS total FROM public.course",
    );
    if (rows[0]?.total === 0) {
      console.log("\n→ Populando cursos, disciplinas e aulas iniciais...");
      const seedSql = readFileSync(seedSqlPath, "utf8");
      await pool.query(seedSql);
      console.log("✔ Dados iniciais inseridos com sucesso.");
    } else {
      console.log("\n✔ Banco já possui cursos cadastrados (sincronizando métricas de disciplinas...).");
      await pool.query(`
        UPDATE public.subject AS s
        SET
          "lessonsCount" = COALESCE(agg.lessons_count, 0),
          "lessonsDurationSeconds" = COALESCE(agg.total_duration, 0),
          "firstLessonId" = agg.first_lesson_id
        FROM (
          SELECT
            s2.id AS subject_id,
            COUNT(l.id)::int AS lessons_count,
            COALESCE(SUM(l."durationSeconds"), 0)::int AS total_duration,
            (
              SELECT l2.id
              FROM public.lesson AS l2
              WHERE l2."subjectId" = s2.id
              ORDER BY l2.number ASC
              LIMIT 1
            ) AS first_lesson_id
          FROM public.subject AS s2
          LEFT JOIN public.lesson AS l ON l."subjectId" = s2.id
          GROUP BY s2.id
        ) AS agg
        WHERE s.id = agg.subject_id;
      `);
    }
  } finally {
    await pool.end();
  }
};

console.log("=== Setup Inicial — Plataforma UBL ===");
ensureEnvFile();
loadEnv({ path: envPath });
const localDatabaseUrl = assertLocalDatabaseUrl();
ensureDockerRunning();
run(
  "docker compose -f compose.dev.yml up -d --wait",
  "Subindo PostgreSQL via Docker Compose...",
);
run(
  "pnpm exec prisma contract emit",
  "Emitindo contrato Prisma 8 (contract.json e contract.d.ts)...",
);
run(
  "pnpm exec prisma db migrate",
  "Aplicando migrations Prisma 8 no banco de dados...",
);
await seedDatabaseIfEmpty(localDatabaseUrl);

console.log("\n✔ Ambiente local pronto!");
console.log("  • Iniciar app:        pnpm dev (http://localhost:3000)");
console.log("  • Rodar verificações: pnpm check");
console.log("  • Abrir banco:        pnpm db:studio\n");
