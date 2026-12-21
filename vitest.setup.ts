import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Executado antes de cada arquivo de teste de componentes (`environment: "jsdom"`).
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
