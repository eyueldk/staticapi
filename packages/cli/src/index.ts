#!/usr/bin/env node
import { subcommands, run } from "cmd-ts";
import { buildCommand } from "./commands/build";
import { devCommand } from "./commands/dev";
import { register } from "ts-node";

register({
  transpileOnly: true,
});

const app = subcommands({
  name: "staticapi",
  description: "Static API generator CLI",
  cmds: {
    build: buildCommand,
    dev: devCommand,
  },
});

run(app, process.argv.slice(2));
