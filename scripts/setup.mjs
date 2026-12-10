#!/usr/bin/env node

import "dotenv/config";
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";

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
      "✖ Docker não está em execução. Inicie o Docker Desktop / Docker Engine e rode `npm run setup` novamente.",
    );
    process.exit(1);
  }
};

const seedDatabaseIfEmpty = async () => {
  if (!existsSync(seedSqlPath)) {
    return;
  }

  const host = process.env.POSTGRES_HOST || "localhost";
  const port = Number(process.env.POSTGRES_PORT || 5432);
  const database = process.env.POSTGRES_DB || "ubl";
  const user = process.env.POSTGRES_USER || "ubl";
  const password =
    process.env.POSTGRES_PASSWORD || "ubl-dev-password-change-in-production";

  const pool = new pg.Pool({ host, port, database, user, password });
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
      console.log("\n✔ Banco já possui cursos cadastrados (seed ignorado).");
    }
  } finally {
    await pool.end();
  }
};

console.log("=== Setup Inicial — Plataforma UBL ===");
ensureEnvFile();
ensureDockerRunning();
run("docker compose up -d --wait", "Subindo PostgreSQL via Docker Compose...");
run(
  "npx prisma contract emit",
  "Emitindo contrato Prisma 8 (contract.json e contract.d.ts)...",
);
run(
  "npx prisma db update --yes",
  "Aplicando contrato Prisma 8 no banco de dados...",
);
await seedDatabaseIfEmpty();

console.log("\n✔ Ambiente local pronto!");
console.log("  • Iniciar app:        npm run dev (http://localhost:3000)");
console.log("  • Rodar verificações: npm run check");
console.log("  • Abrir banco:        npm run db:studio\n");
