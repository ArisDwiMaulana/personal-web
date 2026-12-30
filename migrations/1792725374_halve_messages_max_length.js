/// <reference path="../data/types.d.ts" />
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("messages");
    const nameField = collection.fields.getByName("name");
    if (nameField) nameField.max = 60;
    const messageField = collection.fields.getByName("message");
    if (messageField) messageField.max = 2000;
    app.save(collection);
  },
  (app) => {
    const collection = app.findCollectionByNameOrId("messages");
    const nameField = collection.fields.getByName("name");
    if (nameField) nameField.max = 120;
    const messageField = collection.fields.getByName("message");
    if (messageField) messageField.max = 4000;
    app.save(collection);
  },
);
