#!/usr/bin/env node

import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

if (process.env.CI && process.env.CI !== "false") {
  process.exit(0);
}

const rootDir = process.cwd();
const envPath = resolve(rootDir, ".env");
const envExamplePath = resolve(rootDir, ".env.example");

if (!existsSync(envPath) && existsSync(envExamplePath)) {
  copyFileSync(envExamplePath, envPath);
  console.log("✔ .env criado a partir de .env.example para desenvolvimento local.");
}
