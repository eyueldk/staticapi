import type { Config } from "./config.ts";
import type { LoadedRouteDefinition } from "./loader.ts";

export interface BuildContext {
  config: Config;
  routes: LoadedRouteDefinition[];
}

export abstract class Plugin {

  name: string;

  constructor({ name }: { name: string }) {
    this.name = name;
  }

  abstract build(context: BuildContext): void | Promise<void>;
}