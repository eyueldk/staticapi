import { glob } from "glob";
import { posix } from "path";
import { defineConfig, loadConfig, type Config } from "./config.ts";
import { RouteDefinition } from "./route.ts";
import { Project, type Type } from "ts-morph";
import { getExportedType, importModule } from "./utils.ts";

export interface LoadedRouteDefinition {
  type: Type;
  filePath: string;
  exportedName: string;
  definition: RouteDefinition;
}

export class Loader {

  config: Config;
  project: Project;

  constructor(args: {
    config: Config;
  }) {
    this.config = args.config;
    this.project = new Project({
      tsConfigFilePath: "tsconfig.json",
    });
  }

  async loadRoutes(): Promise<LoadedRouteDefinition[]> {
    const routes: LoadedRouteDefinition[] = [];
    const pattern = "**/*.{ts,js,tsx,jsx}";
    const paths = await glob(pattern, { 
      absolute: true, 
      cwd: this.config.inDir, 
    });
    for (const path of paths) {
      let module = {};
      try {
        module = await importModule(path);
      } catch (e) {
        throw new Error(`Error loading file ${path}: ${e}`);
      }
      for (const [key, definition] of Object.entries(module)) {
        const type = getExportedType({ 
          project: this.project, 
          filePath: path, 
          exportedName: key 
        });
        if (!type) {
          throw new Error(`RouteDefinition not found.`);
        }
        if (definition?.constructor.name === "RouteDefinition") {
          routes.push({ 
            type, 
            filePath: path,
            exportedName: key,
            definition: definition as RouteDefinition 
          });
        }
      }
    }
    return routes;
  }
}