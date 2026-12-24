/// <reference path="../data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("articles");
  collection.listRule = 'status = "published"';
  collection.viewRule = 'status = "published"';
  app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("articles");
  collection.listRule = "";
  collection.viewRule = "";
  app.save(collection);
});
