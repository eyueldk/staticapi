export function defineRoute<
  TInput, 
  TOutput,
  const TRoutePath extends RoutePath
>(args: { 
  path: TRoutePath;
  entries?: RouteEntries<TInput>;
  handler: RouteHandler<TInput, TOutput>;
}) {
  return new RouteDefinition({
    path: args.path,
    entries: args.entries,
    handler: args.handler,
  });
}

export type RoutePath = string;

export type RouteEntries<T> = () => T[] | Promise<T[]>;

export type RouteHandler<T, R> = (input: T) => R | Promise<R>;

export class RouteDefinition<
  TInput = any, 
  TOutput = any, 
  const TRoutePath extends RoutePath = RoutePath
> {

  path: TRoutePath;
  entries?: RouteEntries<TInput>;
  handler: RouteHandler<TInput, TOutput>;

  constructor(args: {
    path: TRoutePath;
    entries?: RouteEntries<TInput>;
    handler: RouteHandler<TInput, TOutput>;
  }) {
    this.path = args.path;
    this.entries = args.entries;
    this.handler = args.handler;
  }
}