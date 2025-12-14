await Bun.build({
  entrypoints: ["./src/index.ts"],
  naming: "[dir]/cli.[ext]",
  outdir: "./dist",
  target: "node",
  minify: true,
  format: "esm",
  external: ["ts-node"],
});