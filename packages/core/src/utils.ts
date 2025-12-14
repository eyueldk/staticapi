import type { Project } from "ts-morph";
import path from "path";
import * as fs from "fs/promises";
import { pathToFileURL } from "url";

export type ExtractPathParams<S extends string> =
  S extends `${string}/:${infer Param}/${infer Rest}`
    ? Param | ExtractPathParams<`/${Rest}`>
    : S extends `${string}/:${infer Param}`
      ? Param
      : never;

export function extractPathParams(path: string): string[] {
  const regex = /\{([^}]+)\}/g;
  const matches = path.matchAll(regex);
  return Array.from(matches).map(match => match[1]!);
}

export function resolvePathParams(path: string, params: Record<string, string>): string {
  const regex = /\{([^}]+)\}/g;
  return path.replace(regex, (_, key) => {
    const exists = key in params;
    if (!exists) {
      throw new Error(`Missing value for path parameter: ${key}`);
    }
    return params[key] as string;
  });
}

export function getExportedType({
  project,
  filePath, 
  exportedName
}: {
  project: Project;
  filePath: string; 
  exportedName: string;
}) {
  const file = project.addSourceFileAtPath(filePath);
  const exportedDeclarations = file.getExportedDeclarations();
  const [declaration] = exportedDeclarations.get(exportedName) ?? [];
  if (!declaration) return;
  return declaration.getType();
}

export async function writeFile(filePath: string, content: string) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, content);
}

export async function importModule(filePath: string) {
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);
  const moduleURL = pathToFileURL(absolutePath).href;
  return import(moduleURL);
}