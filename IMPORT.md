# Recipe import file (fork)

Upload it in the Recipes panel with the **Import** button (top right, next to the cog),
or call the `recipes.import` action with the same `recipes` list.

```json
{
  "format": "ha-recipes-import",
  "version": 1,
  "recipes": [
    {
      "title": "Buttermilk pancakes",
      "servings": 4,
      "time_minutes": 25,
      "tags": ["breakfast"],
      "ingredients": [
        {"amount": "200", "unit": "g", "name": "flour"},
        {"amount": "1½", "unit": "cups", "name": "buttermilk"},
        {"amount": "2", "name": "eggs"},
        "a pinch of salt"
      ],
      "steps": ["Whisk the dry ingredients.", "Add buttermilk and eggs.", "Fry in a hot pan."],
      "photo_base64": "data:image/jpeg;base64,...",
      "source_url": "https://example.com/pancakes"
    }
  ]
}
```

- Only `title` is required. A bare list (`[ {...}, {...} ]`) works too.
- Ingredient groups (like Base and Toppings): give an ingredient `"group": "Toppings"`, or put
  `{"group": "Toppings"}` (or a text line `"Toppings:"` / `"## Toppings"`) before the ingredients of that group.
- Both unit systems: add `"alt": {"amount": "320", "unit": "ml"}` to an ingredient whose source also gives the
  other system. The tablet's US/Metric toggle shows whichever fits; scaling scales both.
- `tags`: tags from your tag list (default `breakfast`, `lunch`, `dinner`, `dessert`, `snack`). Tags not in the list are dropped. If a recipe already exists, the panel asks whether to replace it.
- `ingredients`: objects (`amount` must be a number like `2`, `0.5`, `½`, `1 1/2`, `2-3`; it is what gets
  scaled) or plain text lines (only a leading number becomes the amount).
- `photo_base64` is optional (base64 or a data URL). HA never downloads anything from the web.
- `source_url` and other unknown keys are ignored.
- A recipe whose title already exists is skipped. With `"replace": true` on the action it is updated instead.
- The panel sends the recipes one at a time and shows how many were added, skipped or failed.
