# Send recipe to Home Assistant (browser extension)

Reads the recipe data most recipe sites include (schema.org JSON-LD), lets you check the title,
servings, time, tags, ingredients and steps, then either:

- **Send to Home Assistant**: calls `recipes.import` with your long-lived token, or
- **Save import file**: downloads a `.json` you upload with **Import** in the Recipes panel (see ../IMPORT.md).

The photo is downloaded by your browser, shrunk to 1600 px and sent as base64, so Home Assistant itself
never fetches anything from the web. A recipe with a name that already exists is skipped.

## Install (Chrome, Edge, Brave, Arc)

1. Open `chrome://extensions`, turn on **Developer mode**.
2. **Load unpacked**, pick this `browser-extension` folder.
3. Pin it. Open the popup once, expand **Home Assistant settings**, enter your HA URL
   (e.g. `http://homeassistant.local:8123`) and a long-lived token (HA profile, Security tab, at the bottom).

The first send asks to allow access to your HA address and to the site's photo host.
Needs the forked ha-recipes (with `recipes.import`) installed in HA.
