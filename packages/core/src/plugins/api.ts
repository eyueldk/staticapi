import { join } from "path";
import { Plugin, type BuildContext } from "../plugin.ts";
import { resolvePathParams, writeFile } from "../utils.ts";

export function api(): ApiPlugin {
  return new ApiPlugin();
}

export class ApiPlugin extends Plugin {

  constructor() {
    super({ name: "api" });
  }

  async build(context: BuildContext) {
    for (const route of context.routes) {
      const entries = await route.definition.entries?.() ?? [];
      if (entries.length == 0) {
        entries.push({});
      }
      for (const entry of entries) {
        const response = await route.definition.handler(entry);
        const path = resolvePathParams(route.definition.path, entry);
        const outFile = join(context.config.outDir, path);
        await writeFile(outFile, JSON.stringify(response));          
      }
    }
  }
}