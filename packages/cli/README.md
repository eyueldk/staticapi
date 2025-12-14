# @staticapi/cli

CLI tool for generating static API files from TypeScript route definitions.

## Installation

```bash
npm install -D @staticapi/cli
# or
bun add -d @staticapi/cli
# or
pnpm add -D @staticapi/cli
```

## Usage

### Build

Generate static API files:

```bash
npx staticapi build
```

This command:
- Loads configuration from `staticapi.config.ts` (or uses defaults)
- Scans your input directory for TypeScript route definitions
- Generates static API files in the output directory
- Includes OpenAPI documentation generation

### Dev

Watch for changes and automatically regenerate API files:

```bash
npx staticapi dev
```

This command:
- Performs an initial build
- Watches the input directory for file changes
- Automatically regenerates API files when changes are detected
- Uses debouncing to avoid excessive rebuilds

## Configuration

Create a `staticapi.config.ts` file in your project root:

```typescript
import { defineConfig } from "@staticapi/core";

export default defineConfig({
  inDir: "src/api",      // Input directory (default: "src/api")
  outDir: "dist/api",    // Output directory (default: "dist/api")
  plugins: [             // Optional: customize plugins
    // api(),
    // openapi(),
  ],
});
```

## Requirements

- Node.js >= 18
- TypeScript ^5

## License

MIT
