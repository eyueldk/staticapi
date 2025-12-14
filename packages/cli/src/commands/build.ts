import { command } from "cmd-ts";
import { Builder, loadConfig } from "@staticapi/core";
import { logger } from "../logger";

export const buildCommand = command({
  name: "build",
  description: "Generate static API files",
  args: {},
  handler: async () => {
    try {
      logger.start("Loading configuration...");
      const config = await loadConfig();
      logger.success(`Configuration loaded`);
      logger.info(`  Input directory: ${config.inDir}`);
      logger.info(`  Output directory: ${config.outDir}`);
      logger.info(`  Plugins: ${config.plugins.length}`);

      logger.start("Building static API...");
      const builder = new Builder({ config });
      await builder.build();
      logger.ready("Build complete!");
    } catch (error) {
      logger.fail("Build failed");
      if (error instanceof Error) {
        logger.error(error.message);
        if (error.stack) {
          logger.debug(error.stack);
        }
      } else {
        logger.error(String(error));
      }
      process.exit(1);
    }
  },
});

