#!/usr/bin/env node

import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = process.cwd();
const envPath = resolve(rootDir, ".env");
const envExamplePath = resolve(rootDir, ".env.example");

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

console.log("=== Setup Inicial — Plataforma UBL ===");
ensureEnvFile();
ensureDockerRunning();
run("docker compose up -d --wait", "Subindo PostgreSQL via Docker Compose...");
run("npx prisma contract emit", "Emitindo contrato Prisma 8 (contract.json e contract.d.ts)...");
run(
  "npx prisma db update --yes",
  "Aplicando contrato Prisma 8 no banco de dados...",
);

console.log("\n✔ Ambiente local pronto!");
console.log("  • Iniciar app:        npm run dev (http://localhost:3000)");
console.log("  • Rodar verificações: npm run check");
console.log("  • Abrir banco:        npm run db:studio\n");
