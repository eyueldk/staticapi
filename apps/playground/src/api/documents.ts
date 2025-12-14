import { defineRoute } from "@staticapi/core";

const documents = [
  { id: "1", name: "Collection 1", content: "Content 1" },
  { id: "2", name: "Collection 2", content: "Content 2" },
];

export const listDocuments = defineRoute({
  path: "/documents/index.json",
  handler: () => documents.map(collection => ({ id: collection.id })),
});

export const getDocument = defineRoute({
  path: "/documents/{id}/index.json",
  entries: () => documents.map(document => ({ id: document.id })),
  handler: ({ id }) => documents.find(document => document.id === id),
});
