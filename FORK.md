# Fork notes

This is raftguy/ha-importable-recipes, shown in HA as "Importable Recipes". It is not the original and is not maintained by its author.

Forked from https://github.com/martijnvanonz/ha-recipes at ed7dcb8 (v0.7.1, MIT).

Changes from upstream:
- Recipes and photos only come from Home Assistant: the `photo_url` option of `recipes.save` (which downloaded a photo
  from the internet) is removed. Photos come in by upload in the panel or `photo_base64`.
- Tags: default `breakfast`, `lunch`, `dinner`, `dessert`, `snack`; add or remove tags in the panel settings (`recipes/set_tags`, list returned by `recipes/list` as `tags`). Removing a tag takes it off every recipe.
- Recipes without a photo show a soft gradient with their initials.
- Photos: served only by exact server-made name (`<32 hex>.jpg`), with `nosniff` and a sandbox CSP; every upload is re-encoded by Pillow, and images over 50 megapixels are refused before decoding. `photo_url` is only ever `/api/recipes/photos/<name>`.
- Ingredient groups (Base, Toppings…): optional `group` on each ingredient; heading rows in the editor, headings in the recipe view.
- Import: `recipes/import` websocket command, `recipes.import` action and an **Import** button in the panel that takes a
  `.json` import file (format in IMPORT.md). Same title = skipped.
- Both unit systems: an ingredient may carry `alt` ({amount, unit}), the other system as the source gave it. Kept on save, import and export, scaled with the recipe, shown in grey on the recipe page.
- Export: a button on the list (exports what's shown) and on a recipe page (that recipe). The file uses the import format, photos included.
- `browser-extension/`: Chrome extension that turns a recipe web page into an import (sends it to HA or saves the file).

A wall display can read recipes over its existing HA websocket (`recipes/list`) and loads photos from
`<ha_url>/api/recipes/photos/<name>`. Ticks and the focused step are kept on the display, not in HA.

Install: copy `custom_components/recipes` to Home Assistant's `config/custom_components/`, restart HA, then
Settings → Devices & services → Add integration → Recipes.
