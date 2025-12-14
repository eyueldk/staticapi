import { command } from "cmd-ts";
import { watch } from "chokidar";
import { debounce } from "../utils";
import { Builder, loadConfig } from "@staticapi/core";
import { logger } from "../logger";

export const devCommand = command({
  name: "dev",
  description: "Watch for changes and regenerate API files",
  args: {},
  handler: async () => {
    try {
      logger.start("Starting dev mode...");
      const config = await loadConfig();
      logger.success("Configuration loaded");
      logger.info(`  Input directory: ${config.inDir}`);
      logger.info(`  Output directory: ${config.outDir}`);
      logger.info(`  Plugins: ${config.plugins.length}`);

      const builder = new Builder({ config });

      // Initial generation
      logger.start("Generating initial build...");
      await builder.build();
      logger.ready("Initial build complete!");

      // Watch for changes with debounce
      let isBuilding = false;
      const debouncedGenerate = debounce(async () => {
        if (isBuilding) {
          logger.debug("Build already in progress, skipping...");
          return;
        }
        try {
          isBuilding = true;
          logger.start("Change detected, regenerating...");
          await builder.build();
          logger.ready("Regeneration complete!");
        } catch (error) {
          logger.fail("Regeneration failed");
          if (error instanceof Error) {
            logger.error(error.message);
          } else {
            logger.error(String(error));
          }
        } finally {
          isBuilding = false;
        }
      }, 1000);

      const watcher = watch(config.inDir, {
        persistent: true,
      });

      watcher
        .on("change", (path: string) => {
          logger.info(`File changed: ${path}`);
          debouncedGenerate();
        })
        .on("add", (path: string) => {
          logger.info(`File added: ${path}`);
          debouncedGenerate();
        })
        .on("unlink", (path: string) => {
          logger.warn(`File removed: ${path}`);
          debouncedGenerate();
        })
        .on("error", (error: unknown) => {
          logger.fail("Watcher error");
          if (error instanceof Error) {
            logger.error(error.message);
          } else {
            logger.error(String(error));
          }
        });

      logger.ready(`Watching ${config.inDir} for changes...`);
      logger.info("Press Ctrl+C to stop");

      // Handle graceful shutdown
      process.on("SIGINT", () => {
        logger.warn("\nShutting down...");
        watcher.close();
        logger.info("Watcher closed");
        process.exit(0);
      });
    } catch (error) {
      logger.fail("Dev mode failed to start");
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

