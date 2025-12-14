import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "dist/api/openapi.json",
  output: "src/client",
});