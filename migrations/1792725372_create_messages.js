/// <reference path="../data/types.d.ts" />
migrate(
  (app) => {
    const collection = new Collection({
      type: "base",
      name: "messages",
      listRule: null,
      viewRule: null,
      createRule: "",
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
          max: 120,
        },
        {
          name: "email",
          type: "email",
          required: true,
        },
        {
          name: "message",
          type: "text",
          required: true,
          max: 4000,
        },
        {
          name: "created",
          type: "autodate",
          onCreate: true,
          onUpdate: false,
        },
      ],
    });

    app.save(collection);
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId("messages");
      app.delete(collection);
    } catch (_) {}
  },
);
