import type { Type } from "ts-morph";
import { Plugin, type BuildContext } from "../plugin.ts";
import type { OpenAPIV3_1 } from "openapi-types";
import { extractPathParams, writeFile } from "../utils.ts";
import type { LoadedRouteDefinition } from "../loader.ts";
import { pascalCase } from "change-case";
import path from "path";

export function openapi({
  path
}: {
  path?: string;
} = {}): OpenApiPlugin {
  return new OpenApiPlugin({ path });
}

export class OpenApiPlugin extends Plugin {

  path: string;

  constructor({ 
    path = "openapi.json"
  }: { 
    path?: string 
  }) {
    super({ name: "openapi" });
    this.path = path;
  }

  async build(context: BuildContext) {
    const document = generateOpenApiDocument({ routes: context.routes });
    const filePath = path.join(context.config.outDir, this.path);
    writeFile(filePath, JSON.stringify(document));
  }
}

function generateOpenApiDocument({
  routes
}: {
  routes: LoadedRouteDefinition[]
}): OpenAPIV3_1.Document {
  const paths: Record<string, OpenAPIV3_1.PathItemObject> = {};
  for (const route of routes) {
    const path = route.definition.path;
    paths[path] = buildPath({ path, route });
  }
  return {
    openapi: "3.1.0",
    info: {
      title: "Static API",
      version: "1.0.0",
    },
    paths,
  }
}

function buildPath({
  path,
  route,
}: {
  path: string;
  route: LoadedRouteDefinition;
}): OpenAPIV3_1.PathItemObject {
  const [inputType, outputType] = route.type.getTypeArguments();
  if (!inputType || !outputType) {
    throw new Error(`Unexpected RouteDefinition type arguments: ${route.type.getTypeArguments().length} arguments encountered (expected 2)`);
  }
  const operationId = route.exportedName;
  // const operationId = buildOperationId(path);
  const parameters = buildParameters(path, inputType);
  return {
    get: {
      operationId,
      parameters,
      responses: {
        200: {
          description: `GET ${path}`,
          content: {
            "application/json": {
              schema: buildOpenApiSchema(outputType) as any,
            }
          }
        } 
      }
    }
  };
}

export function buildOperationId(path: string): string {
  const segments = path
    .split("/")
    .filter(Boolean);
  const name = segments.map(segment => {
    if (segment.startsWith('{') && segment.endsWith('}')) {
      return segment.slice(1, -1);
    }
    return segment;
  }).map(segment => pascalCase(segment)).join('');
  return `get${name}`;
}

function buildParameters(path: string, inputType: Type) {
  const extractedParams = extractPathParams(path);
  if (extractedParams.length === 0) return;
  return extractedParams.map(param => {
    const prop = inputType.getProperty(param);
    const type = prop?.getDeclarations()[0]?.getType();
    return {
      name: param,
      in: "path",
      required: true,
      schema: {
        type: type?.isNumber() ? "number" : "string",
      } 
    } satisfies OpenAPIV3_1.ParameterObject;
  });
}

function buildOpenApiSchema(
  type: Type,
  seen = new Set<Type>()
): OpenAPIV3_1.SchemaObject {
  if (seen.has(type)) return {}; // prevent infinite recursion
  seen.add(type);

  // --- Primitives ---
  if (type.isString()) return { type: "string" };
  if (type.isNumber()) return { type: "number" };
  if (type.isBoolean()) return { type: "boolean" };
  if (type.isNull()) return { type: "null" };
  if (type.isUndefined()) return {}; // OpenAPI usually omits undefined

  // --- Arrays ---
  if (type.isArray()) {
    const elementType = type.getArrayElementTypeOrThrow();
    return {
      type: "array",
      items: buildOpenApiSchema(elementType, seen),
    };
  }

  // --- Unions ---
  if (type.isUnion()) {
    return {
      anyOf: type.getUnionTypes().map(t => buildOpenApiSchema(t, seen)),
    };
  }

  // --- Functions ---
  const callSignatures = type.getCallSignatures();
  if (callSignatures.length > 0) {
    const callSignature = callSignatures[0]!;
    const returnType = callSignature.getReturnType();
    return buildOpenApiSchema(returnType, seen);
  }

  // --- Objects / class instances ---
  if (type.isObject()) {
    const properties: Record<string, any> = {};
    const required: string[] = [];
    for (const prop of type.getProperties()) {
      const decl = prop.getDeclarations()[0];
      if (!decl) continue;
      const propType = prop.getTypeAtLocation(decl);
      properties[prop.getName()] = buildOpenApiSchema(propType, seen);
      if (!prop.isOptional()) required.push(prop.getName());
    }
    return {
      type: "object",
      properties,
      required,
    };
  }

  // --- Fallback ---
  return {};
}