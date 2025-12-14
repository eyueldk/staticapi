import { defineRoute } from "@staticapi/core";

const collections = [
  { id: 1, name: "Collection 1" },
  { id: 2, name: "Collection 2" },
];

export const listCollections = defineRoute({
  path: "/collections/index.json",
  handler: () => collections.map(collection => ({ id: collection.id })),
});

export const getCollection = defineRoute({
  path: "/collections/{id}/index.json",
  entries: () => collections.map(collection => ({ id: collection.id })),
  handler: ({ id }) => collections.find(collection => collection.id === id)!,
});