import { glob } from "glob";
import type { Plugin } from "./plugin.ts";
import { api } from "./plugins/api.ts";
import { openapi } from "./plugins/index.ts";
import { importModule } from "./utils.ts";

export interface Config {
  inDir: string;
  outDir: string;
  plugins: Plugin[];
}

export function defineConfig(config: {
  inDir?: string;
  outDir?: string;
  plugins?: Plugin[];
}): Config {
  return {
    inDir: config.inDir ?? "src/api",
    outDir: config.outDir ?? "dist/api",
    plugins: config.plugins ?? [api(), openapi()],
  };
}

export async function loadConfig(): Promise<Config> {
  const [path] = await glob("staticapi.config.{ts,js}", {
    absolute: true,
  });
  if (!path) return defineConfig({});
  const module = await importModule(path);
  return module.default;
}