/// <reference path="../data/types.d.ts" />
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("messages");
    const nameField = collection.fields.getByName("name");
    if (nameField) {
      nameField.required = false;
    }
    collection.fields.removeByName("email");
    app.save(collection);
  },
  (app) => {
    const collection = app.findCollectionByNameOrId("messages");
    const nameField = collection.fields.getByName("name");
    if (nameField) {
      nameField.required = true;
    }
    if (!collection.fields.getByName("email")) {
      collection.fields.add(
        new Field({
          name: "email",
          type: "email",
          required: true,
        }),
      );
    }
    app.save(collection);
  },
);
