import { rm } from "fs/promises";
import { type Config } from "./config.ts";
import { Loader } from "./loader.ts";

export class Builder {

  config: Config;

  constructor({
    config
  }: {
    config: Config;
  }) {
    this.config = config;
  }

  async build() {
    const routes = await this.loadRoutes();
    await this.clean();
    await Promise.all(
      this.config.plugins.map(async plugin => {
        await plugin.build({
          config: this.config,
          routes,
        });
      })
    );
  }

  private async loadRoutes() {
    const loader = new Loader({ config: this.config });
    return await loader.loadRoutes();
  }

  private async clean() {
    await rm(this.config.outDir, { recursive: true, force: true });
  }
}