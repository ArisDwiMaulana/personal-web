/// <reference path="../data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("articles");
  collection.indexes = [
    ...collection.indexes,
    "CREATE UNIQUE INDEX `idx_articles_slug` ON `articles` (`slug`)",
  ];
  app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("articles");
  collection.indexes = collection.indexes.filter(
    (idx) => !idx.includes("idx_articles_slug"),
  );
  app.save(collection);
});
