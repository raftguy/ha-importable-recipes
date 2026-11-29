// Recipes panel for Home Assistant. Plain web component, no build step.
// Views: list -> detail -> (edit | add-to-shopping-list dialog).

const TAGS = ["breakfast", "lunch", "dinner", "dessert", "snack"]; // fork: default tags (the list is editable)

// Fork: a soft gradient with initials for recipes without a photo (same hash as the display).
function placeholderStyle(title) {
  let h = 0;
  for (const c of String(title || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const hue = h % 360;
  return `background: linear-gradient(135deg, hsl(${hue}, 45%, 82%), hsl(${(hue + 40) % 360}, 45%, 70%))`;
}
function initials(title) {
  const words = String(title || "").split(/\s+/).map((w) => w.replace(/^[^\p{L}\p{N}]+/u, "")).filter((w) => w && !/^(a|an|the)$/i.test(w));
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

const STRINGS = {
  en: {
    title: "Recipes",
    new: "New recipe",
    search: "Search recipes",
    empty: "No recipes yet. Tap 'New recipe' to add one.",
    noMatch: "No recipe matches your search.",
    people: (n) => (n === 1 ? "1 person" : `${n} people`),
    ingredientsCount: (n) => (n === 1 ? "1 ingredient" : `${n} ingredients`),
    ingredients: "Ingredients",
    steps: "Steps",
    addToList: "Add to shopping list",
    edit: "Edit",
    delete: "Delete",
    confirmDelete: "Tap again to delete",
    back: "Back",
    whatToAdd: "What do you need?",
    forPeople: "For",
    all: "All",
    none: "None",
    addN: (n) => (n === 1 ? "Add 1 item" : `Add ${n} items`),
    cancel: "Cancel",
    added: (a, s) => `Added ${a}` + (s ? ` · ${s} already on the list` : ""),
    nothingAdded: (s) => (s ? `Everything is already on the list (${s})` : "Nothing added"),
    editTitle: "Edit recipe",
    newTitle: "New recipe",
    photo: "Photo",
    choosePhoto: "Choose photo",
    changePhoto: "Change photo",
    removePhoto: "Remove photo",
    uploading: "Uploading…",
    name: "Title",
    servings: "Number of people",
    ingredientsHelp: "Amount can be 250, 0,5, 1/2 or 1½",
    save: "Save",
    saved: "Recipe saved",
    deleted: "Recipe deleted",
    needTitle: "Please enter a title",
    noIngredients: "This recipe has no ingredients yet.",
    amount: "Amount",
    unit: "Unit",
    ingredient: "Ingredient",
    addIngredient: "Ingredient",
    addGroup: "Group",
    groupLabel: "Group name",
    groupPlaceholder: "Group name, like Base or Toppings",
    addStep: "Step",
    stepPlaceholder: (n) => `Step ${n}`,
    remove: "Remove",
    moveUp: "Move up",
    moveDown: "Move down",
    settings: "Settings",
    shoppingList: "Your shopping list",
    settingsHelp: "Ingredients you add go to this list. Each person can choose their own.",
    useDefault: (name) => `Default (${name})`,
    listSaved: "Shopping list saved",
    addedTo: (name) => `to ${name}`,
    cookThis: "Cook this",
    doneCooking: "Done cooking",
    planned: "On the menu",
    plannedToast: (title) => `${title} is on the menu`,
    clearedToast: "Enjoy your meal!",
    sidebarName: "Name in the sidebar",
    sidebarHelp: (def) => `The same for everyone (only admins can change it). Leave empty for the default: ${def}.`,
    sidebarSaved: "Name saved",
    cooked: (n) => `made ${n}×`,
    neverCooked: "never made",
    lastCooked: (d) => `last ${d}`,
    sortAz: "A–Z",
    sortMost: "Most made",
    sortOldest: "Longest ago",
    cookedCount: "Times made",
    lastCookedLabel: "Last made",
    doneToast: (n) => `Enjoy your meal! (made ${n}×)`,
    minutes: (n) => `${n} min`,
    timeLabel: "Cooking time (minutes)",
    filterMine: "My favorites",
    filterFav: "All favorites",
    filterQuick: "Quick",
    tagsLabel: "Tags",
    tagListHelp: "Tags you can put on recipes. Removing a tag takes it off every recipe.",
    tagAdd: "Add tag",
    allTags: "All tags",
    addTagShort: "+ Tag",
    tagRemoveAsk: (tag, n) => `Remove "${tag}"? It is on ${n} recipe(s).`,
    tagsSaved: "Tags saved",
    importReplace: (n) => `${n} recipe(s) already exist. Replace them with the imported version?`,
    tagNames: { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", dessert: "Dessert", snack: "Snack" },
    importBtn: "Import",
    importing: "Importing…",
    importDone: (c, u, s, e) => [c && `${c} added`, u && `${u} updated`, s && `${s} skipped (same name)`, e && `${e} failed`].filter(Boolean).join(" · ") || "Nothing to import",
    importBad: "This is not a recipe import file",
    exportBtn: "Export",
    exporting: "Exporting…",
    exported: (n) => (n === 1 ? "Exported 1 recipe" : `Exported ${n} recipes`),
    favoriteOf: (names) => `Favorite of ${names}`,
    and: "and",
    favorite: "Favorite",
  },
  nl: {
    title: "Recepten",
    new: "Nieuw recept",
    search: "Zoek recepten",
    empty: "Nog geen recepten. Tik op 'Nieuw recept' om er een toe te voegen.",
    noMatch: "Geen recept gevonden.",
    people: (n) => (n === 1 ? "1 persoon" : `${n} personen`),
    ingredientsCount: (n) => (n === 1 ? "1 ingrediënt" : `${n} ingrediënten`),
    ingredients: "Ingrediënten",
    steps: "Bereiding",
    addToList: "Op boodschappenlijst",
    edit: "Bewerken",
    delete: "Verwijderen",
    confirmDelete: "Tik nog eens om te verwijderen",
    back: "Terug",
    whatToAdd: "Wat heb je nodig?",
    forPeople: "Voor",
    all: "Alles",
    none: "Niets",
    addN: (n) => (n === 1 ? "Voeg 1 toe" : `Voeg ${n} toe`),
    cancel: "Annuleren",
    added: (a, s) => `${a} toegevoegd` + (s ? ` · ${s} stond er al op` : ""),
    nothingAdded: (s) => (s ? `Alles stond er al op (${s})` : "Niets toegevoegd"),
    editTitle: "Recept bewerken",
    newTitle: "Nieuw recept",
    photo: "Foto",
    choosePhoto: "Kies foto",
    changePhoto: "Andere foto",
    removePhoto: "Foto weg",
    uploading: "Uploaden…",
    name: "Titel",
    servings: "Aantal personen",
    ingredientsHelp: "Hoeveelheid mag 250, 0,5, 1/2 of 1½ zijn",
    save: "Opslaan",
    saved: "Recept opgeslagen",
    deleted: "Recept verwijderd",
    needTitle: "Vul een titel in",
    noIngredients: "Dit recept heeft nog geen ingrediënten.",
    amount: "Hoeveel",
    unit: "Eenheid",
    ingredient: "Ingrediënt",
    addIngredient: "Ingrediënt",
    addGroup: "Groep",
    groupLabel: "Groepsnaam",
    groupPlaceholder: "Groepsnaam, bijv. Bodem of Topping",
    addStep: "Stap",
    stepPlaceholder: (n) => `Stap ${n}`,
    remove: "Verwijderen",
    moveUp: "Omhoog",
    moveDown: "Omlaag",
    settings: "Instellingen",
    shoppingList: "Jouw boodschappenlijst",
    settingsHelp: "Ingrediënten die je toevoegt komen op deze lijst. Iedereen kan een eigen lijst kiezen.",
    useDefault: (name) => `Standaard (${name})`,
    listSaved: "Boodschappenlijst opgeslagen",
    addedTo: (name) => `op ${name}`,
    cookThis: "Dit gaan we koken",
    doneCooking: "Klaar met koken",
    planned: "Op het menu",
    plannedToast: (title) => `${title} staat op het menu`,
    clearedToast: "Eet smakelijk!",
    sidebarName: "Naam in het zijmenu",
    sidebarHelp: (def) => `Voor iedereen hetzelfde (alleen beheerders kunnen het wijzigen). Leeg laten voor de standaard: ${def}.`,
    sidebarSaved: "Naam opgeslagen",
    cooked: (n) => `${n}× gemaakt`,
    neverCooked: "nog nooit gemaakt",
    lastCooked: (d) => `laatst ${d}`,
    sortAz: "A–Z",
    sortMost: "Vaakst",
    sortOldest: "Langst geleden",
    cookedCount: "Keer gemaakt",
    lastCookedLabel: "Laatst gemaakt",
    doneToast: (n) => `Eet smakelijk! (${n}× gemaakt)`,
    minutes: (n) => `${n} min`,
    timeLabel: "Bereidingstijd (minuten)",
    filterMine: "Mijn favorieten",
    filterFav: "Alle favorieten",
    filterQuick: "Snel",
    tagsLabel: "Labels",
    tagListHelp: "Labels die je aan recepten kunt geven. Een label verwijderen haalt het van alle recepten af.",
    tagAdd: "Label toevoegen",
    allTags: "Alle labels",
    addTagShort: "+ Label",
    tagRemoveAsk: (tag, n) => `"${tag}" verwijderen? Het staat op ${n} recept(en).`,
    tagsSaved: "Labels opgeslagen",
    importReplace: (n) => `${n} recept(en) bestaan al. Vervangen door de geïmporteerde versie?`,
    tagNames: { breakfast: "Ontbijt", lunch: "Lunch", dinner: "Diner", dessert: "Dessert", snack: "Snack" },
    importBtn: "Importeren",
    importing: "Bezig met importeren…",
    importDone: (c, u, s, e) => [c && `${c} toegevoegd`, u && `${u} bijgewerkt`, s && `${s} overgeslagen (zelfde naam)`, e && `${e} mislukt`].filter(Boolean).join(" · ") || "Niets te importeren",
    importBad: "Dit is geen importbestand voor recepten",
    exportBtn: "Exporteren",
    exporting: "Bezig met exporteren…",
    exported: (n) => (n === 1 ? "1 recept geëxporteerd" : `${n} recepten geëxporteerd`),
    favoriteOf: (names) => `Favoriet van ${names}`,
    and: "en",
    favorite: "Favoriet",
  },
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- ingredients are {amount, unit, name}; units are only suggestions ----------

const UNITS = ["g", "kg", "mg", "ml", "cl", "dl", "l", "el", "tl", "stuk", "stuks", "blik", "blikken", "zakje", "zakjes",
  "pak", "pakje", "pakjes", "teen", "tenen", "snufje", "bos", "bosje", "plak", "plakken", "scheutje", "kopje", "kopjes",
  "pot", "potje", "handje", "handvol", "theelepel", "eetlepel", "gram", "liter", "fles", "flesje", "stukje", "stukjes",
  "cup", "cups", "tbsp", "tsp", "oz", "lb", "pinch", "pinches", "clove", "cloves", "tin", "tins", "can", "cans",
  "sachet", "sachets", "bunch", "bunches", "slice", "slices", "piece", "pieces", "handful", "jar", "jars",
  "pack", "packs", "packet", "packets", "bottle", "bottles", "sprig", "sprigs", "stick", "sticks", "dash"];
const FRAC = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
function prettyAmount(text) {
  text = String(text || "").trim();
  const one = (part) => {
    part = part.trim();
    let value = null;
    let m;
    if ((m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(part))) value = +m[1] + m[2] / m[3];
    else if ((m = /^(\d+)\/(\d+)$/.exec(part))) value = m[1] / m[2];
    else if ((m = /^(\d+)\s*([½¼¾⅓⅔⅛])$/.exec(part))) return m[1] + m[2];
    else if (/^\d+[.,]\d+$/.test(part)) value = parseFloat(part.replace(",", "."));
    else return part;
    const whole = Math.floor(value);
    const rest = value - whole;
    if (Math.abs(rest) < 0.01) return String(whole);
    for (const [ch, f] of Object.entries(FRAC)) if (Math.abs(rest - f) < 0.01) return whole ? `${whole}${ch}` : ch;
    return part;
  };
  return text.split(/\s*[-–]\s*/).map(one).join("-");
}

const emptyRow = () => ({ amount: "", unit: "", name: "" });
// Fork: ingredient groups. In the editor a group is a heading row {heading: true, name};
// stored, each ingredient under it carries "group".
const toRows = (ings) => {
  const rows = [];
  let g = "";
  for (const i of ings) {
    if ((i.group || "") !== g) {
      g = i.group || "";
      rows.push({ heading: true, name: g });
    }
    const { group, ...rest } = i;
    rows.push(rest);
  }
  return rows;
};

class RecipesPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._recipes = [];
    this._view = "list";
    this._current = null;
    this._search = "";
    this._loaded = false;
    this._draft = null;
    this._dialog = null;
    this._confirmDelete = false;
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
    this.shadowRoot.addEventListener("change", (e) => this._onChange(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._onKeyDown(e));
    this.shadowRoot.addEventListener("focusout", (e) => this._onFocusOut(e));
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) {
      this._render();
      this._load();
    }
  }

  set narrow(value) {
    if (this._narrow === value) return;
    this._narrow = value;
    if (this._hass) this._render();
  }

  get _t() {
    const lang = (this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2);
    return STRINGS[lang] || STRINGS.en;
  }

  async _load() {
    try {
      const res = await this._hass.callWS({ type: "recipes/list" });
      this._recipes = res.recipes;
      this._lists = { current: res.shopping_list, own: res.own_shopping_list, def: res.default_shopping_list };
      this._planned = res.planned;
      this._panelTitle = { value: res.panel_title, def: res.default_panel_title };
      this._tags = res.tags || TAGS;
      this._users = res.users || {};
      this._userId = res.user_id;
      if (this._current) this._current = this._recipes.find((r) => r.id === this._current.id) || null;
      if (!this._current && this._view === "detail") this._view = "list";
    } catch (err) {
      this._toast(err.message || String(err));
    }
    this._loaded = true;
    this._render();
  }

  // ---------- events ----------

  _onClick(e) {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;
    const t = this._t;
    switch (action) {
      case "menu":
        this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
        break;
      case "open":
        this._current = this._recipes.find((r) => r.id === el.dataset.id);
        this._view = "detail";
        this._confirmDelete = false;
        this._render();
        this.shadowRoot.querySelector(".content")?.scrollTo(0, 0);
        break;
      case "back":
        this._view = this._view === "edit" && this._current ? "detail" : "list";
        this._draft = null;
        this._render();
        break;
      case "new":
        this._draft = { title: "", servings: 2, time_minutes: "", ingredients: [emptyRow()], steps: [""], photo: null, photo_url: null, tags: [] };
        this._current = null;
        this._view = "edit";
        this._render();
        break;
      case "edit": {
        const r = this._current;
        this._draft = {
          id: r.id,
          title: r.title,
          servings: r.servings,
          ingredients: r.ingredients.length ? toRows(r.ingredients) : [emptyRow()],
          steps: r.steps.length ? [...r.steps] : [""],
          photo: r.photo,
          photo_url: r.photo_url,
          cooked_count: r.cooked_count || 0,
          time_minutes: r.time_minutes || "",
          last_cooked: r.last_cooked || "",
          tags: [...(r.tags || [])],
        };
        this._view = "edit";
        this._render();
        break;
      }
      case "delete":
        if (!this._confirmDelete) {
          this._confirmDelete = true;
          this._render();
          return;
        }
        this._delete();
        break;
      case "pick-photo":
        this.shadowRoot.querySelector("#photo-input").click();
        break;
      case "remove-photo":
        this._draft.photo = null;
        this._draft.photo_url = null;
        this._render();
        break;
      case "save":
        this._save();
        break;
      case "settings":
        this._view = "settings";
        this._render();
        break;
      case "tag-remove":
        this._removeTag(el.dataset.tag);
        break;
      case "tag-add":
        this._addTag();
        break;
      case "save-panel-title":
        this._savePanelTitle();
        break;
      case "pick-list":
        this._setList(el.dataset.entity || null);
        break;
      case "plan":
        this._plan(this._current.id, this._current.servings);
        break;
      case "filter": {
        const f = el.dataset.filter;
        localStorage.setItem("recipes-filter", this._filter === f ? "" : f);
        this._render();
        break;
      }
      case "fav": {
        const r = this._recipes.find((x) => x.id === el.dataset.id);
        if (r) this._toggleFav(r);
        break;
      }
      case "tag": {
        const d = this._draft;
        const k = el.dataset.tag;
        d.tags = d.tags.includes(k) ? d.tags.filter((x) => x !== k) : this._tagList().filter((x) => x === k || d.tags.includes(x));
        this._render();
        break;
      }
      case "tag-filter":
        localStorage.setItem("recipes-tag", this._tagFilter === el.dataset.tag ? "" : el.dataset.tag);
        this._render();
        break;
      case "export":
        // List view: what is shown (search and filters apply). Detail view: this recipe.
        this._export(this._view === "detail" && this._current ? [this._current] : this._filtered());
        break;
      case "import":
        this.shadowRoot.querySelector("#import-input").click();
        break;
      case "sort":
        localStorage.setItem("recipes-sort", el.dataset.sort);
        this._render();
        break;
      case "unplan":
        this._plan(null, null, true);
        break;
      case "open-planned":
        this._current = this._recipes.find((r) => r.id === this._planned?.id) || null;
        if (this._current) {
          this._view = "detail";
          this._render();
        }
        break;
      case "add-ingredient":
        this._addIngredient(this._draft.ingredients.length);
        break;
      case "add-group": {
        const rows = this._draft.ingredients;
        const blank = rows.length === 1 && !rows[0].heading && !rows[0].name && !rows[0].amount;
        const at = blank ? 0 : rows.length;
        rows.splice(at, 0, { heading: true, name: "" });
        if (!blank) rows.push(emptyRow());
        this._focus = `[data-kind="ing"][data-index="${at}"][data-part="name"]`;
        this._render();
        break;
      }
      case "remove-ingredient":
        this._draft.ingredients.splice(Number(el.dataset.index), 1);
        if (!this._draft.ingredients.length) this._draft.ingredients.push(emptyRow());
        this._render();
        break;
      case "add-step":
        this._addStep(this._draft.steps.length);
        break;
      case "remove-step":
        this._draft.steps.splice(Number(el.dataset.index), 1);
        if (!this._draft.steps.length) this._draft.steps.push("");
        this._render();
        break;
      case "step-up":
      case "step-down": {
        const i = Number(el.dataset.index);
        const j = action === "step-up" ? i - 1 : i + 1;
        const steps = this._draft.steps;
        if (j < 0 || j >= steps.length) return;
        [steps[i], steps[j]] = [steps[j], steps[i]];
        this._render();
        break;
      }
      case "open-add":
        this._openAdd();
        break;
      case "close-dialog":
        this._dialog = null;
        this._render();
        break;
      case "servings-down":
      case "servings-up":
        this._setDialogServings(this._dialog.servings + (action === "servings-up" ? 1 : -1));
        break;
      case "select-all":
      case "select-none":
        this._dialog.selected = this._dialog.items.map(() => action === "select-all");
        this._render();
        break;
      case "confirm-add":
        this._confirmAdd();
        break;
      case "backdrop":
        if (e.target === el) {
          this._dialog = null;
          this._render();
        }
        break;
    }
  }

  _onInput(e) {
    const field = e.target.dataset.field;
    if (field === "search") {
      this._search = e.target.value;
      this._renderList();
      return;
    }
    const kind = e.target.dataset.kind;
    if (this._draft && kind === "ing") {
      this._draft.ingredients[Number(e.target.dataset.index)][e.target.dataset.part] = e.target.value;
      return;
    }
    if (this._draft && kind === "step") {
      this._draft.steps[Number(e.target.dataset.index)] = e.target.value;
      this._autoGrow(e.target);
      return;
    }
    if (this._draft && field) this._draft[field] = e.target.value;
  }

  _onKeyDown(e) {
    if (e.key !== "Enter" || e.isComposing || !this._draft) return;
    const kind = e.target.dataset.kind;
    const index = Number(e.target.dataset.index);
    if (kind === "ing") {
      e.preventDefault();
      if (e.target.dataset.part !== "name") {
        // Enter in amount/unit: go to the next field of this row.
        const next = e.target.dataset.part === "amount" ? "unit" : "name";
        this.shadowRoot.querySelector(`[data-kind="ing"][data-index="${index}"][data-part="${next}"]`)?.focus();
        return;
      }
      this._addIngredient(index + 1);
    } else if (kind === "step" && !e.shiftKey) {
      e.preventDefault();
      this._addStep(index + 1);
    }
  }

  _onFocusOut(e) {
    if (e.target.dataset?.part === "amount" && this._draft) {
      const pretty = prettyAmount(e.target.value);
      if (pretty !== e.target.value) {
        e.target.value = pretty;
        this._draft.ingredients[Number(e.target.dataset.index)].amount = pretty;
      }
    }
  }

  _addIngredient(at) {
    this._draft.ingredients.splice(at, 0, emptyRow());
    this._focus = `[data-kind="ing"][data-index="${at}"][data-part="amount"]`;
    this._render();
  }

  _addStep(at) {
    this._draft.steps.splice(at, 0, "");
    this._focus = `[data-kind="step"][data-index="${at}"]`;
    this._render();
  }

  _autoGrow(el) {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }

  _onChange(e) {
    if (e.target.id === "photo-input" && e.target.files?.length) this._upload(e.target.files[0]);
    if (e.target.id === "import-input" && e.target.files?.length) this._import(e.target.files[0]);
    // Fork: tag dropdowns (the tag list can be long).
    if (e.target.id === "tag-filter") {
      localStorage.setItem("recipes-tag", e.target.value);
      this._render();
    }
    if (e.target.id === "tag-pick" && e.target.value && this._draft) {
      const k = e.target.value;
      this._draft.tags = this._tagList().filter((x) => x === k || this._draft.tags.includes(x));
      this._render();
    }
    const idx = e.target.dataset.item;
    if (idx !== undefined) {
      this._dialog.selected[Number(idx)] = e.target.checked;
      this._renderDialogButton();
    }
  }

  // ---------- actions ----------

  async _upload(file) {
    this._draft.uploading = true;
    this._render();
    try {
      const body = new FormData();
      body.append("file", file);
      const resp = await this._hass.fetchWithAuth("/api/recipes/photo", { method: "POST", body });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.message || resp.statusText);
      this._draft.photo = data.photo;
      this._draft.photo_url = `/api/recipes/photos/${data.photo}`;
    } catch (err) {
      this._toast(err.message || String(err));
    }
    this._draft.uploading = false;
    this._render();
  }

  // Fork: import file = {"format": "ha-recipes-import", "recipes": [...]} or a bare list (see IMPORT.md).
  async _import(file) {
    const t = this._t;
    let list;
    try {
      const data = JSON.parse(await file.text());
      list = Array.isArray(data) ? data : data.recipes;
      if (!Array.isArray(list)) throw new Error();
    } catch (err) {
      this._toast(t.importBad);
      return;
    }
    this._toast(t.importing);
    const sum = { created: 0, updated: 0, skipped: 0, errors: [] };
    for (const recipe of list) {
      // One per message: photos can be big.
      try {
        const res = await this._hass.callWS({ type: "recipes/import", recipes: [recipe] });
        sum.created += res.created.length;
        sum.updated += res.updated.length;
        sum.skipped += res.skipped.length;
        sum.errors.push(...res.errors.map((e) => `${e.title}: ${e.error}`));
      } catch (err) {
        sum.errors.push(`${recipe?.title || "?"}: ${err.message || err}`);
      }
    }
    if (sum.skipped && confirm(t.importReplace(sum.skipped))) {
      sum.updated += sum.skipped;
      for (const recipe of list) {
        try {
          const res = await this._hass.callWS({ type: "recipes/import", recipes: [recipe], replace: true });
          sum.skipped -= res.updated.length;
        } catch (err) {
          sum.errors.push(`${recipe?.title || "?"}: ${err.message || err}`);
        }
      }
      sum.updated -= sum.skipped;
    }
    await this._load();
    this._toast(t.importDone(sum.created, sum.updated, sum.skipped, sum.errors.length) + (sum.errors.length ? ` (${sum.errors[0]})` : ""));
  }

  // Fork: export in the import format (IMPORT.md), photos included, so it can be imported again.
  async _export(recipes) {
    const t = this._t;
    if (!recipes.length) return;
    this._toast(t.exporting);
    const photo = async (url) => {
      try {
        const resp = await fetch(url);
        if (!resp.ok) return null;
        const blob = await resp.blob();
        return await new Promise((ok) => {
          const fr = new FileReader();
          fr.onload = () => ok(fr.result);
          fr.onerror = () => ok(null);
          fr.readAsDataURL(blob);
        });
      } catch (err) {
        return null;
      }
    };
    const out = [];
    for (const r of recipes) {
      const item = {
        title: r.title,
        servings: r.servings,
        time_minutes: r.time_minutes || null,
        tags: r.tags || [],
        ingredients: r.ingredients,
        steps: r.steps,
      };
      if (r.photo_url) {
        const data = await photo(r.photo_url);
        if (data) item.photo_base64 = data;
      }
      out.push(item);
    }
    const data = { format: "ha-recipes-import", version: 1, exported: new Date().toISOString(), recipes: out };
    const name = recipes.length === 1
      ? recipes[0].title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recipe"
      : `recipes-${new Date().toISOString().slice(0, 10)}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `${name}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    this._toast(t.exported(out.length));
  }

  async _save() {
    const d = this._draft;
    const t = this._t;
    if (!d.title.trim()) {
      this._toast(t.needTitle);
      return;
    }
    const msg = {
      type: "recipes/save",
      title: d.title.trim(),
      servings: Math.max(1, Math.min(50, parseInt(d.servings, 10) || 1)),
      ingredients: (() => {
        let g = "";
        const out = [];
        for (const r of d.ingredients) {
          if (r.heading) { g = (r.name || "").trim(); continue; }
          const i = { amount: prettyAmount(r.amount), unit: (r.unit || "").trim(), name: (r.name || "").trim() };
          if (!(i.name || i.amount || i.unit)) continue;
          if (g) i.group = g;
          if (r.alt && r.alt.unit) i.alt = { amount: String(r.alt.amount || ""), unit: r.alt.unit }; // fork: kept as imported
          out.push(i);
        }
        return out;
      })(),
      steps: d.steps.map((s) => s.trim()).filter(Boolean),
      time_minutes: parseInt(d.time_minutes, 10) > 0 ? Math.min(1440, parseInt(d.time_minutes, 10)) : null,
      ...(d.id ? { cooked_count: Math.max(0, parseInt(d.cooked_count, 10) || 0), last_cooked: d.last_cooked || null } : {}),
      photo: d.photo || null,
      tags: d.tags || [],
    };
    if (d.id) msg.recipe_id = d.id;
    try {
      const res = await this._hass.callWS(msg);
      this._current = res.recipe;
      this._draft = null;
      this._view = "detail";
      this._toast(t.saved);
      await this._load();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  async _plan(recipeId, servings, cooked = false) {
    try {
      const msg = { type: "recipes/plan", recipe_id: recipeId };
      if (recipeId && servings) msg.servings = servings;
      if (!recipeId && cooked) msg.cooked = true;
      const res = await this._hass.callWS(msg);
      this._planned = res.planned;
      this._toast(
        res.planned ? this._t.plannedToast(res.planned.title)
          : res.cooked ? this._t.doneToast(res.cooked.cooked_count) : this._t.clearedToast
      );
      if (res.cooked) await this._load();
      this._render();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  async _setList(entityId) {
    try {
      const res = await this._hass.callWS({ type: "recipes/set_shopping_list", entity_id: entityId });
      this._lists = { ...this._lists, current: res.shopping_list, own: entityId };
      this._toast(this._t.listSaved);
      this._render();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  _tagList() {
    return this._tags || TAGS;
  }

  _tagName(k) {
    return this._t.tagNames[k] || k.charAt(0).toUpperCase() + k.slice(1);
  }

  async _setTags(tags) {
    try {
      const res = await this._hass.callWS({ type: "recipes/set_tags", tags });
      this._tags = res.tags;
      await this._load();
      this._toast(this._t.tagsSaved);
    } catch (err) {
      this._toast(err.message || String(err));
    }
    this._render();
  }

  _addTag() {
    const input = this.shadowRoot.getElementById("tag-new");
    const tag = (input?.value || "").trim().toLowerCase();
    if (tag && !this._tagList().includes(tag)) this._setTags([...this._tagList(), tag]);
  }

  _removeTag(tag) {
    const n = this._recipes.filter((r) => (r.tags || []).includes(tag)).length;
    if (n && !confirm(this._t.tagRemoveAsk(this._tagName(tag), n))) return;
    this._setTags(this._tagList().filter((x) => x !== tag));
  }

  async _savePanelTitle() {
    const value = this.shadowRoot.querySelector("#panel-title")?.value ?? "";
    try {
      const res = await this._hass.callWS({ type: "recipes/set_panel_title", title: value.trim() || null });
      this._panelTitle = { ...this._panelTitle, value: value.trim() || null };
      this._toast(`${this._t.sidebarSaved}: ${res.panel_title}`);
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  _listName(entityId) {
    return this._hass.states[entityId]?.attributes?.friendly_name || entityId;
  }

  async _delete() {
    try {
      await this._hass.callWS({ type: "recipes/delete", recipe_id: this._current.id });
      this._current = null;
      this._view = "list";
      this._toast(this._t.deleted);
      await this._load();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  async _openAdd() {
    const r = this._current;
    this._dialog = { servings: r.servings, items: [...r.ingredients_text], selected: r.ingredients.map(() => true) };
    this._render();
  }

  async _setDialogServings(n) {
    n = Math.max(1, Math.min(50, n));
    const dlg = this._dialog;
    dlg.servings = n;
    try {
      const res = await this._hass.callWS({ type: "recipes/scale", recipe_id: this._current.id, servings: n });
      dlg.items = res.items;
    } catch (err) {
      this._toast(err.message || String(err));
    }
    this._render();
  }

  async _confirmAdd() {
    const dlg = this._dialog;
    const items = dlg.items.filter((_, i) => dlg.selected[i]);
    if (!items.length) return;
    try {
      const res = await this._hass.callWS({
        type: "recipes/add_to_shopping_list",
        items,
        recipe_id: this._current.id,
        servings: dlg.servings,
      });
      const t = this._t;
      const where = t.addedTo(this._listName(res.shopping_list));
      this._toast(
        (res.added.length ? t.added(res.added.length, res.skipped.length) : t.nothingAdded(res.skipped.length)) + ` ${where}`
      );
      this._dialog = null;
      await this._load();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  _toast(message) {
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message }, bubbles: true, composed: true }));
  }

  // ---------- rendering ----------

  _render() {
    if (!this._hass) return;
    const t = this._t;
    let body = "";
    let title = t.title;
    let left = this._narrow
      ? `<button class="icon" data-action="menu" aria-label="menu"><ha-icon icon="mdi:menu"></ha-icon></button>`
      : "";
    let right = "";
    if (this._view === "list") {
      right = `<button class="icon" data-action="export" aria-label="${t.exportBtn}" title="${t.exportBtn}"><ha-icon icon="mdi:file-export-outline"></ha-icon></button>
        <button class="icon" data-action="import" aria-label="${t.importBtn}" title="${t.importBtn}"><ha-icon icon="mdi:file-import-outline"></ha-icon></button>
        <input id="import-input" type="file" accept=".json,application/json" hidden>
        <button class="icon" data-action="settings" aria-label="${t.settings}"><ha-icon icon="mdi:cog"></ha-icon></button>
        <button class="primary small" data-action="new"><ha-icon icon="mdi:plus"></ha-icon><span>${t.new}</span></button>`;
      body = this._listHtml();
    } else if (this._view === "settings") {
      left = `<button class="icon" data-action="back" aria-label="${t.back}"><ha-icon icon="mdi:arrow-left"></ha-icon></button>`;
      title = t.settings;
      body = this._settingsHtml();
    } else if (this._view === "detail" && this._current) {
      left = `<button class="icon" data-action="back" aria-label="${t.back}"><ha-icon icon="mdi:arrow-left"></ha-icon></button>`;
      title = esc(this._current.title);
      right = `<button class="icon" data-action="export" aria-label="${t.exportBtn}" title="${t.exportBtn}"><ha-icon icon="mdi:file-export-outline"></ha-icon></button>
        <button class="icon" data-action="edit" aria-label="${t.edit}"><ha-icon icon="mdi:pencil"></ha-icon></button>`;
      body = this._detailHtml();
    } else if (this._view === "edit") {
      left = `<button class="icon" data-action="back" aria-label="${t.back}"><ha-icon icon="mdi:close"></ha-icon></button>`;
      title = this._draft?.id ? t.editTitle : t.newTitle;
      right = `<button class="primary small" data-action="save"><span>${t.save}</span></button>`;
      body = this._editHtml();
    }
    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <div class="toolbar">${left}<div class="title">${title}</div>${right}</div>
      <div class="content">${body}</div>
      ${this._dialog ? this._dialogHtml() : ""}`;
    if (this._view === "edit") {
      this.shadowRoot.querySelectorAll('textarea[data-kind="step"]').forEach((el) => this._autoGrow(el));
      if (this._focus) {
        this.shadowRoot.querySelector(this._focus)?.focus();
        this._focus = null;
      }
    }
  }

  _filtered() {
    const q = this._search.trim().toLowerCase();
    let list = !q ? [...this._recipes] : this._recipes.filter(
      (r) => r.title.toLowerCase().includes(q) || r.ingredients_text.some((i) => i.toLowerCase().includes(q))
    );
    const filter = this._filter;
    if (filter === "mine") list = list.filter((r) => this._isMine(r));
    if (filter === "fav") list = list.filter((r) => (r.favorites || []).length);
    if (filter === "quick") list = list.filter((r) => r.time_minutes && r.time_minutes <= 30);
    const tag = this._tagFilter;
    if (tag) list = list.filter((r) => (r.tags || []).includes(tag));
    const sort = this._sort;
    if (sort === "most") list.sort((a, b) => (b.cooked_count || 0) - (a.cooked_count || 0) || a.title.localeCompare(b.title));
    if (sort === "oldest") list.sort((a, b) => (a.last_cooked || "").localeCompare(b.last_cooked || "") || a.title.localeCompare(b.title));
    return list;
  }

  get _tagFilter() {
    return localStorage.getItem("recipes-tag") || "";
  }

  get _filter() {
    return localStorage.getItem("recipes-filter") || "";
  }

  _isMine(r) {
    return (r.favorites || []).includes(this._userId);
  }

  _favNames(r, exceptMe = false) {
    const ids = (r.favorites || []).filter((id) => !(exceptMe && id === this._userId));
    const names = ids.map((id) => (this._users || {})[id]).filter(Boolean);
    if (names.length <= 1) return names.join("");
    return `${names.slice(0, -1).join(", ")} ${this._t.and} ${names[names.length - 1]}`;
  }

  async _toggleFav(r) {
    try {
      const res = await this._hass.callWS({ type: "recipes/favorite", recipe_id: r.id, favorite: !this._isMine(r) });
      Object.assign(r, res.recipe);
      if (this._current?.id === r.id) this._current = r;
      this._render();
    } catch (err) {
      this._toast(err.message || String(err));
    }
  }

  get _sort() {
    return localStorage.getItem("recipes-sort") || "az";
  }

  _dateText(iso) {
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    const d = new Date(`${iso}T12:00:00`);
    const sameYear = d.getFullYear() === new Date().getFullYear();
    return d.toLocaleDateString(lang, sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  }

  _cookedLine(r) {
    const t = this._t;
    if (!r.cooked_count) return t.neverCooked;
    return r.last_cooked ? `${t.cooked(r.cooked_count)} · ${t.lastCooked(this._dateText(r.last_cooked))}` : t.cooked(r.cooked_count);
  }

  _cardsHtml() {
    const t = this._t;
    const list = this._filtered();
    if (!this._loaded) return "";
    if (!this._recipes.length) return `<p class="empty">${t.empty}</p>`;
    if (!list.length) return `<p class="empty">${t.noMatch}</p>`;
    return list
      .map(
        (r) => `
        <div class="card" role="button" tabindex="0" data-action="open" data-id="${esc(r.id)}">
          <div class="card-img">
            ${r.photo_url ? `<img src="${esc(r.photo_url)}" alt="" loading="lazy">` : `<div class="placeholder" style="${placeholderStyle(r.title)}"><span>${esc(initials(r.title))}</span></div>`}
            <button class="fav ${this._isMine(r) ? "on" : ""}" data-action="fav" data-id="${esc(r.id)}" aria-label="${t.favorite}">
              <ha-icon icon="${this._isMine(r) ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon></button>
          </div>
          <div class="card-text">
            <div class="card-title">${esc(r.title)}</div>
            <div class="meta">${(r.tags || []).map((k) => esc(this._tagName(k)) + " · ").join("")}${t.people(r.servings)}${r.time_minutes ? ` · ⏱ ${t.minutes(r.time_minutes)}` : ""} · ${this._cookedLine(r)}</div>
            ${this._favNames(r, true) ? `<div class="meta fav-line">❤ ${esc(this._favNames(r, true))}</div>` : ""}
          </div>
        </div>`
      )
      .join("");
  }

  _listHtml() {
    const t = this._t;
    const search = this._recipes.length > 4
      ? `<div class="search"><ha-icon icon="mdi:magnify"></ha-icon><input id="search" data-field="search" placeholder="${t.search}" value="${esc(this._search)}"></div>`
      : "";
    const sorts = this._recipes.length > 1
      ? `<div class="sorts">${[["az", t.sortAz], ["most", t.sortMost], ["oldest", t.sortOldest]]
          .map(([k, label]) => `<button class="chip ${this._sort === k ? "active" : ""}" data-action="sort" data-sort="${k}">${label}</button>`)
          .join("")}<span class="chip-sep"></span>${[["mine", "mdi:heart", t.filterMine], ["fav", "mdi:heart-multiple", t.filterFav], ["quick", "mdi:timer-outline", t.filterQuick]]
          .map(([k, icon, label]) => `<button class="chip ${this._filter === k ? "active" : ""}" data-action="filter" data-filter="${k}"><ha-icon icon="${icon}"></ha-icon>${label}</button>`)
          .join("")}</div>`
      : "";
    const tags = this._recipes.length > 1
      ? `<div class="sorts"><select id="tag-filter" class="tag-select ${this._tagFilter ? "active" : ""}"><option value="">${t.allTags}</option>${this._tagList()
          .map((k) => `<option value="${esc(k)}" ${this._tagFilter === k ? "selected" : ""}>${esc(this._tagName(k))}</option>`).join("")}</select></div>`
      : "";
    return `${this._plannedHtml()}${search}${sorts}${tags}<div class="grid" id="grid">${this._cardsHtml()}</div>`;
  }

  _plannedHtml() {
    const p = this._planned;
    if (!p) return "";
    const t = this._t;
    return `
      <div class="planned">
        <button class="planned-main" data-action="open-planned">
          ${p.photo_url ? `<img src="${esc(p.photo_url)}" alt="">` : `<ha-icon icon="mdi:chef-hat"></ha-icon>`}
          <div><div class="planned-label">${t.planned}</div>
          <div class="planned-title">${esc(p.title)} · ${t.people(p.servings)}</div></div>
        </button>
        <button class="text" data-action="unplan" aria-label="${t.doneCooking}" title="${t.doneCooking}"><ha-icon icon="mdi:check"></ha-icon><span>${t.doneCooking}</span></button>
      </div>`;
  }

  _renderList() {
    const grid = this.shadowRoot.querySelector("#grid");
    if (grid) grid.innerHTML = this._cardsHtml();
  }

  _settingsHtml() {
    const t = this._t;
    const lists = Object.keys(this._hass.states).filter((e) => e.startsWith("todo.")).sort();
    const own = this._lists?.own || null;
    const def = this._lists?.def;
    const option = (entity, label, checked) => `
      <button class="item list-option" data-action="pick-list" data-entity="${esc(entity || "")}">
        <ha-icon icon="${checked ? "mdi:radiobox-marked" : "mdi:radiobox-blank"}"></ha-icon>
        <span>${esc(label)}</span>
      </button>`;
    return `
      <div class="form">
        <h2>${t.shoppingList}</h2>
        <div class="help">${t.settingsHelp}</div>
        <div class="items settings-list">
          ${option(null, t.useDefault(this._listName(def)), !own)}
          ${lists.map((e) => option(e, this._listName(e), own === e)).join("")}
        </div>
        <h2 class="settings-h2">${t.tagsLabel}</h2>
        <div class="help">${t.tagListHelp}</div>
        <div class="sorts">${this._tagList().map((k) => `<button class="chip active" data-action="tag-remove" data-tag="${esc(k)}">${esc(this._tagName(k))} ✕</button>`).join("")}</div>
        <div class="title-row">
          <input id="tag-new" maxlength="24" placeholder="${t.tagAdd}" autocomplete="off">
          <button class="primary" data-action="tag-add"><span>${t.tagAdd}</span></button>
        </div>
        ${this._hass.user?.is_admin ? `
          <h2 class="settings-h2">${t.sidebarName}</h2>
          <div class="help">${t.sidebarHelp(esc(this._panelTitle?.def || ""))}</div>
          <div class="title-row">
            <input id="panel-title" maxlength="40" value="${esc(this._panelTitle?.value || "")}"
                   placeholder="${esc(this._panelTitle?.def || "")}" autocomplete="off">
            <button class="primary" data-action="save-panel-title"><span>${t.save}</span></button>
          </div>` : ""}
      </div>`;
  }

  _detailHtml() {
    const t = this._t;
    const r = this._current;
    const ingredients = r.ingredients.length
      ? r.ingredients.some((i) => i.group)
        ? this._groupedHtml(r)
        : `<ul class="ingredients">${r.ingredients_text.map((i, n) => `<li>${esc(i)}${this._altHtml(r.ingredients[n])}</li>`).join("")}</ul>`
      : `<p class="muted">${t.noIngredients}</p>`;
    const steps = r.steps.length
      ? `<h2>${t.steps}</h2><ol class="steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`
      : "";
    return `
      <div class="detail">
        ${r.photo_url ? `<img class="hero" src="${esc(r.photo_url)}" alt="">` : `<div class="hero placeholder hero-ph" style="${placeholderStyle(r.title)}"><span>${esc(initials(r.title))}</span></div>`}
        <h1>${esc(r.title)}</h1>
        <div class="meta big"><ha-icon icon="mdi:account-group"></ha-icon> ${t.people(r.servings)}
          ${r.time_minutes ? `<ha-icon icon="mdi:timer-outline" class="sep-icon"></ha-icon> ${t.minutes(r.time_minutes)}` : ""}
          <ha-icon icon="mdi:chef-hat" class="sep-icon"></ha-icon> ${this._cookedLine(r)}</div>
        ${(r.tags || []).length ? `<div class="meta big"><ha-icon icon="mdi:tag-outline"></ha-icon> ${r.tags.map((k) => esc(this._tagName(k))).join(", ")}</div>` : ""}
        ${this._favNames(r) ? `<div class="meta big fav-line"><ha-icon icon="mdi:heart"></ha-icon> ${esc(t.favoriteOf(this._favNames(r)))}</div>` : ""}
        <div class="actions">
          <button class="primary wide" data-action="open-add" ${r.ingredients.length ? "" : "disabled"}>
            <ha-icon icon="mdi:cart-plus"></ha-icon><span>${t.addToList}</span>
          </button>
          ${this._planned?.id === r.id
            ? `<button class="outline" data-action="unplan"><ha-icon icon="mdi:check"></ha-icon><span>${t.doneCooking}</span></button>`
            : `<button class="outline" data-action="plan"><ha-icon icon="mdi:chef-hat"></ha-icon><span>${t.cookThis}</span></button>`}
          <button class="outline round-fav ${this._isMine(r) ? "on" : ""}" data-action="fav" data-id="${esc(r.id)}" aria-label="${t.favorite}">
            <ha-icon icon="${this._isMine(r) ? "mdi:heart" : "mdi:heart-outline"}"></ha-icon></button>
        </div>
        <div class="columns">
          <section><h2>${t.ingredients}</h2>${ingredients}</section>
          <section>${steps}</section>
        </div>
        <div class="danger-zone">
          <button class="text danger" data-action="delete">
            <ha-icon icon="mdi:delete"></ha-icon><span>${this._confirmDelete ? t.confirmDelete : t.delete}</span>
          </button>
        </div>
      </div>`;
  }

  _altHtml(ing) {
    // Fork: the other unit system, when the source gave one.
    return ing && ing.alt && ing.alt.unit ? ` <span class="muted">(${esc(`${ing.alt.amount} ${ing.alt.unit}`.trim())})</span>` : "";
  }

  _groupedHtml(r) {
    // Fork: ingredients under their group headings.
    let html = "";
    let g = null;
    r.ingredients.forEach((ing, n) => {
      if ((ing.group || "") !== g) {
        if (g !== null) html += "</ul>";
        g = ing.group || "";
        html += `${g ? `<h3 class="grp">${esc(g)}</h3>` : ""}<ul class="ingredients">`;
      }
      html += `<li>${esc(r.ingredients_text[n])}${this._altHtml(ing)}</li>`;
    });
    return html + "</ul>";
  }

  _editHtml() {
    const t = this._t;
    const d = this._draft;
    const photo = d.uploading
      ? `<div class="photo-box"><span class="muted">${t.uploading}</span></div>`
      : d.photo_url
        ? `<div class="photo-box"><img src="${esc(d.photo_url)}" alt=""></div>`
        : `<button class="photo-box" data-action="pick-photo"><ha-icon icon="mdi:camera-plus"></ha-icon><span>${t.choosePhoto}</span></button>`;
    return `
      <div class="form">
        <label>${t.photo}</label>
        ${photo}
        <div class="row">
          ${d.photo_url ? `<button class="text" data-action="pick-photo"><ha-icon icon="mdi:camera"></ha-icon><span>${t.changePhoto}</span></button>
          <button class="text danger" data-action="remove-photo"><ha-icon icon="mdi:close"></ha-icon><span>${t.removePhoto}</span></button>` : ""}
        </div>
        <input id="photo-input" type="file" accept="image/*" hidden>
        <label for="f-title">${t.name}</label>
        <input id="f-title" data-field="title" value="${esc(d.title)}" autocomplete="off">
        <label>${t.tagsLabel}</label>
        <div class="sorts">${(d.tags || []).map((k) => `<button class="chip active" data-action="tag" data-tag="${esc(k)}">${esc(this._tagName(k))} ✕</button>`).join("")}${
          this._tagList().some((k) => !(d.tags || []).includes(k)) ? `<select id="tag-pick" class="tag-select"><option value="">${t.addTagShort}</option>${this._tagList()
            .filter((k) => !(d.tags || []).includes(k)).map((k) => `<option value="${esc(k)}">${esc(this._tagName(k))}</option>`).join("")}</select>` : ""}</div>
        <div class="two-col">
          <div><label for="f-servings">${t.servings}</label>
            <input id="f-servings" data-field="servings" type="number" min="1" max="50" inputmode="numeric" value="${esc(d.servings)}"></div>
          <div><label for="f-time">${t.timeLabel}</label>
            <input id="f-time" data-field="time_minutes" type="number" min="0" max="1440" inputmode="numeric" value="${esc(d.time_minutes)}"></div>
        </div>
        ${d.id ? `
        <div class="two-col">
          <div><label for="f-count">${t.cookedCount}</label>
            <input id="f-count" data-field="cooked_count" type="number" min="0" inputmode="numeric" value="${esc(d.cooked_count)}"></div>
          <div><label for="f-last">${t.lastCookedLabel}</label>
            <input id="f-last" data-field="last_cooked" type="date" value="${esc(d.last_cooked)}"></div>
        </div>` : ""}
        <label>${t.ingredients}</label>
        <div class="help">${t.ingredientsHelp}</div>
        <datalist id="units">${UNITS.map((u) => `<option value="${u}">`).join("")}</datalist>
        <div class="ing-head"><span>${t.amount}</span><span>${t.unit}</span><span>${t.ingredient}</span></div>
        ${d.ingredients
          .map(
            (row, i) => row.heading ? `
          <div class="grp-row">
            <input data-kind="ing" data-index="${i}" data-part="name" value="${esc(row.name)}" placeholder="${esc(t.groupPlaceholder)}"
                   autocomplete="off" aria-label="${t.groupLabel}" enterkeyhint="next">
            <button class="icon small" data-action="remove-ingredient" data-index="${i}" aria-label="${t.remove}">
              <ha-icon icon="mdi:close"></ha-icon></button>
          </div>` : `
          <div class="ing-row">
            <input data-kind="ing" data-index="${i}" data-part="amount" value="${esc(row.amount)}" inputmode="decimal"
                   autocomplete="off" aria-label="${t.amount}" enterkeyhint="next">
            <input data-kind="ing" data-index="${i}" data-part="unit" value="${esc(row.unit)}" list="units"
                   autocomplete="off" autocapitalize="none" aria-label="${t.unit}" enterkeyhint="next">
            <input data-kind="ing" data-index="${i}" data-part="name" value="${esc(row.name)}"
                   autocomplete="off" aria-label="${t.ingredient}" enterkeyhint="next">
            <button class="icon small" data-action="remove-ingredient" data-index="${i}" aria-label="${t.remove}">
              <ha-icon icon="mdi:close"></ha-icon></button>
          </div>`
          )
          .join("")}
        <div class="row"><button class="text" data-action="add-ingredient"><ha-icon icon="mdi:plus"></ha-icon><span>${t.addIngredient}</span></button>
          <button class="text" data-action="add-group"><ha-icon icon="mdi:format-header-pound"></ha-icon><span>${t.addGroup}</span></button></div>
        <label>${t.steps}</label>
        ${d.steps
          .map(
            (step, i) => `
          <div class="step-row">
            <span class="num">${i + 1}</span>
            <textarea data-kind="step" data-index="${i}" rows="1" placeholder="${esc(t.stepPlaceholder(i + 1))}"
                      enterkeyhint="next">${esc(step)}</textarea>
            <div class="step-tools">
              <button class="icon small" data-action="step-up" data-index="${i}" aria-label="${t.moveUp}" ${i === 0 ? "disabled" : ""}>
                <ha-icon icon="mdi:chevron-up"></ha-icon></button>
              <button class="icon small" data-action="step-down" data-index="${i}" aria-label="${t.moveDown}" ${i === d.steps.length - 1 ? "disabled" : ""}>
                <ha-icon icon="mdi:chevron-down"></ha-icon></button>
              <button class="icon small" data-action="remove-step" data-index="${i}" aria-label="${t.remove}">
                <ha-icon icon="mdi:close"></ha-icon></button>
            </div>
          </div>`
          )
          .join("")}
        <div class="row"><button class="text" data-action="add-step"><ha-icon icon="mdi:plus"></ha-icon><span>${t.addStep}</span></button></div>
        <button class="primary wide" data-action="save"><span>${t.save}</span></button>
      </div>`;
  }

  _dialogHtml() {
    const t = this._t;
    const dlg = this._dialog;
    const count = dlg.selected.filter(Boolean).length;
    return `
      <div class="backdrop" data-action="backdrop">
        <div class="dialog" role="dialog" aria-modal="true">
          <div class="dialog-head">
            <h2>${t.whatToAdd}</h2>
            <button class="icon" data-action="close-dialog" aria-label="${t.cancel}"><ha-icon icon="mdi:close"></ha-icon></button>
          </div>
          <div class="stepper">
            <span>${t.forPeople}</span>
            <button class="icon round" data-action="servings-down" ${dlg.servings <= 1 ? "disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button>
            <strong>${t.people(dlg.servings)}</strong>
            <button class="icon round" data-action="servings-up"><ha-icon icon="mdi:plus"></ha-icon></button>
          </div>
          <div class="row select-row">
            <button class="text" data-action="select-all">${t.all}</button>
            <button class="text" data-action="select-none">${t.none}</button>
          </div>
          <div class="items">
            ${dlg.items
              .map(
                (item, i) => `
              <label class="item">
                <input type="checkbox" data-item="${i}" ${dlg.selected[i] ? "checked" : ""}>
                <span>${esc(item)}</span>
              </label>`
              )
              .join("")}
          </div>
          <button class="primary wide" id="add-button" data-action="confirm-add" ${count ? "" : "disabled"}>
            <ha-icon icon="mdi:cart-plus"></ha-icon><span>${t.addN(count)}</span>
          </button>
        </div>
      </div>`;
  }

  _renderDialogButton() {
    const btn = this.shadowRoot.querySelector("#add-button");
    if (!btn) return;
    const count = this._dialog.selected.filter(Boolean).length;
    btn.disabled = !count;
    btn.querySelector("span").textContent = this._t.addN(count);
  }
}

const STYLE = `
  :host { display: block; height: 100%; background: var(--primary-background-color); color: var(--primary-text-color);
          font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
  * { box-sizing: border-box; }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:disabled { opacity: .45; cursor: default; }
  .toolbar { display: flex; align-items: center; gap: 4px; height: var(--header-height, 56px); padding: 0 8px 0 12px;
             background: var(--app-header-background-color, var(--primary-color)); color: var(--app-header-text-color, #fff);
             border-bottom: var(--app-header-border-bottom, none); position: sticky; top: 0; z-index: 2; }
  .toolbar .title { flex: 1; font-size: 20px; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-left: 8px; }
  .toolbar .primary.small { background: rgba(255,255,255,.18); color: inherit; }
  .content { height: calc(100% - var(--header-height, 56px)); overflow-y: auto; padding: 16px; padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
  .icon { background: none; border: none; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; }
  .icon:hover { background: rgba(127,127,127,.15); }
  .icon.round { border: 1px solid var(--divider-color); }
  .primary { background: var(--primary-color); color: var(--text-primary-color, #fff); border: none; border-radius: 20px;
             padding: 0 18px; height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-weight: 500; }
  .primary.small { height: 36px; padding: 0 14px; }
  .primary.wide { width: 100%; height: 48px; border-radius: 24px; font-size: 16px; margin: 16px 0; }
  .text { background: none; border: none; color: var(--primary-color); padding: 8px; display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
  .danger { color: var(--error-color, #db4437); }
  .muted, .help { color: var(--secondary-text-color); }
  .help { font-size: 13px; margin: -2px 0 6px; }
  .empty { text-align: center; color: var(--secondary-text-color); margin-top: 48px; }
  .sorts { display: flex; gap: 8px; max-width: 1200px; margin: -4px auto 14px; flex-wrap: wrap; }
  .chip { background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 16px;
          padding: 6px 14px; font-size: 14px; color: var(--primary-text-color); }
  .chip.active { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
  .meta.big .sep-icon { margin-left: 10px; }
  .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .two-col label { display: block; }
  .search { display: flex; align-items: center; gap: 8px; background: var(--card-background-color); border-radius: 24px;
            padding: 0 16px; height: 44px; margin: 0 auto 16px; max-width: 1200px; border: 1px solid var(--divider-color); }
  .search input { border: none; outline: none; background: none; color: inherit; font: inherit; flex: 1; height: 100%; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; max-width: 1200px; margin: 0 auto; }
  @media (max-width: 600px) { .grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }
  .card { background: var(--card-background-color); border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
          border-radius: var(--ha-card-border-radius, 12px); padding: 0; overflow: hidden; text-align: left; display: flex; flex-direction: column;
          box-shadow: var(--ha-card-box-shadow, none); }
  .card { cursor: pointer; }
  .card-img { position: relative; }
  .fav { position: absolute; top: 8px; right: 8px; width: 38px; height: 38px; border-radius: 50%; border: none;
         background: rgba(0,0,0,.35); color: #fff; display: flex; align-items: center; justify-content: center; --mdc-icon-size: 22px; }
  .fav.on { color: #ff4d6d; background: rgba(255,255,255,.92); }
  .fav-line { color: #e0445e; }
  .round-fav { width: 48px; padding: 0; justify-content: center; }
  .round-fav.on { color: #e0445e; border-color: #e0445e; }
  .tag-select { font: inherit; padding: 6px 10px; border-radius: 16px; border: 1px solid var(--divider-color);
    background: var(--card-background-color); color: var(--primary-text-color); }
  .tag-select.active { border-color: var(--primary-color); color: var(--primary-color); }
  .chip { display: inline-flex; align-items: center; gap: 4px; --mdc-icon-size: 16px; }
  .chip-sep { width: 1px; background: var(--divider-color); margin: 4px 2px; }
  .card img, .placeholder { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
  .placeholder { display: flex; align-items: center; justify-content: center; background: rgba(127,127,127,.12); color: var(--secondary-text-color);
                 --mdc-icon-size: 40px; }
  .card-text { padding: 10px 12px 12px; }
  .card-title { font-weight: 500; line-height: 1.25; font-size: 16px; }
  @media (max-width: 600px) { .card-title { font-size: 14px; } }
  .meta { color: var(--secondary-text-color); font-size: 13px; margin-top: 4px; }
  .meta.big { font-size: 15px; display: flex; align-items: center; gap: 6px; --mdc-icon-size: 20px; }
  .detail { max-width: 900px; margin: 0 auto; }
  .placeholder span { font-size: 2.4em; font-weight: 600; color: rgba(255,255,255,.92); letter-spacing: .04em; text-shadow: 0 1px 3px rgba(0,0,0,.15); }
  .hero-ph { aspect-ratio: auto; height: 200px; }
  .hero { width: 100%; max-height: 420px; object-fit: cover; border-radius: var(--ha-card-border-radius, 12px); display: block; }
  h1 { font-size: 26px; font-weight: 500; margin: 16px 0 4px; }
  h2 { font-size: 18px; font-weight: 500; margin: 8px 0; }
  .columns { display: grid; grid-template-columns: 1fr; gap: 8px 32px; }
  @media (min-width: 760px) { .columns { grid-template-columns: 2fr 3fr; } .detail .primary.wide { width: auto; padding: 0 28px; } }
  .ingredients { padding-left: 20px; margin: 0; line-height: 1.6; }
  .steps { padding-left: 22px; margin: 0; line-height: 1.55; }
  .steps li { margin-bottom: 10px; }
  .actions { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin: 16px 0; }
  .actions .primary.wide { margin: 0; }
  .outline { background: none; border: 1px solid var(--primary-color); color: var(--primary-color); border-radius: 24px;
             height: 48px; padding: 0 22px; display: inline-flex; align-items: center; gap: 8px; font-weight: 500; font-size: 15px; }
  @media (max-width: 759px) { .actions .outline { width: 100%; justify-content: center; } }
  .planned { display: flex; align-items: center; gap: 8px; max-width: 1200px; margin: 0 auto 16px; padding: 8px 8px 8px 8px;
             background: var(--card-background-color); border: 1px solid var(--primary-color); border-radius: 16px; }
  .planned-main { flex: 1; display: flex; align-items: center; gap: 12px; background: none; border: none; text-align: left; padding: 0; min-width: 0; }
  .planned-main img, .planned-main ha-icon { width: 56px; height: 56px; border-radius: 12px; object-fit: cover; flex: none; }
  .planned-main ha-icon { display: flex; align-items: center; justify-content: center; color: var(--primary-color); --mdc-icon-size: 32px; }
  .planned-label { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--primary-color); font-weight: 500; }
  .planned-main > div { min-width: 0; overflow: hidden; }
  .planned-title { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .planned .text { flex: none; }
  @media (max-width: 600px) {
    .planned .text span { display: none; }
    .planned .text { width: 44px; height: 44px; border-radius: 50%; justify-content: center; border: 1px solid var(--primary-color); }
    .planned-main img, .planned-main ha-icon { width: 48px; height: 48px; }
  }
  .danger-zone { margin-top: 32px; border-top: 1px solid var(--divider-color); padding-top: 8px; }
  .form { max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; }
  .form label { font-weight: 500; margin: 14px 0 6px; }
  .form input:not([type=file]), .form textarea { font: inherit; color: inherit; background: var(--card-background-color);
         border: 1px solid var(--divider-color); border-radius: 8px; padding: 10px 12px; width: 100%; }
  .form textarea { resize: vertical; line-height: 1.5; }
  .form input:focus, .form textarea:focus { outline: 2px solid var(--primary-color); outline-offset: -1px; }
  .photo-box { width: 100%; aspect-ratio: 16 / 9; border: 2px dashed var(--divider-color); border-radius: 12px; background: none;
               display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; overflow: hidden;
               color: var(--secondary-text-color); --mdc-icon-size: 36px; }
  .photo-box img { width: 100%; height: 100%; object-fit: cover; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; }
  .ing-head, .ing-row { display: grid; grid-template-columns: 72px 92px 1fr 36px; gap: 6px; align-items: center; }
  .ing-head { font-size: 12px; color: var(--secondary-text-color); margin-bottom: 4px; padding-left: 2px; }
  .ing-row { margin-bottom: 6px; }
  .grp-row { display: grid; grid-template-columns: 1fr 36px; gap: 6px; margin: 12px 0 6px; }
  .form .grp-row input { font-weight: 600; padding: 9px 8px; }
  h3.grp { font-size: 14px; margin: 12px 0 4px; color: var(--secondary-text-color); text-transform: uppercase; letter-spacing: .04em; }
  .form .ing-row input { padding: 9px 8px; min-width: 0; }
  .step-row { display: grid; grid-template-columns: 24px 1fr auto; gap: 6px; align-items: start; margin-bottom: 8px; }
  .step-row .num { font-weight: 500; color: var(--secondary-text-color); padding-top: 11px; text-align: right; }
  .form .step-row textarea { resize: none; overflow: hidden; min-height: 44px; }
  .step-tools { display: flex; flex-direction: row; align-items: center; padding-top: 4px; }
  .icon.small { width: 34px; height: 34px; --mdc-icon-size: 20px; color: var(--secondary-text-color); }
  @media (max-width: 480px) {
    .ing-head, .ing-row { grid-template-columns: 56px 72px 1fr 32px; gap: 4px; }
    .step-tools { grid-column: 2; justify-content: flex-end; margin-top: -4px; padding-top: 0; }
    .step-row { grid-template-columns: 20px 1fr; }
  }
  .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 10; display: flex; align-items: flex-end; justify-content: center; }
  @media (min-width: 600px) { .backdrop { align-items: center; } }
  .dialog { background: var(--card-background-color, var(--primary-background-color)); width: 100%; max-width: 480px; max-height: 90vh;
            border-radius: 20px 20px 0 0; padding: 16px 20px calc(8px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; }
  @media (min-width: 600px) { .dialog { border-radius: 20px; } }
  .dialog-head { display: flex; align-items: center; justify-content: space-between; }
  .stepper { display: flex; align-items: center; gap: 12px; margin: 8px 0; }
  .stepper strong { min-width: 96px; text-align: center; }
  .select-row { margin: 4px -8px; }
  .items { overflow-y: auto; border-top: 1px solid var(--divider-color); border-bottom: 1px solid var(--divider-color); }
  .item { display: flex; align-items: center; gap: 12px; padding: 12px 4px; border-bottom: 1px solid var(--divider-color); cursor: pointer; }
  .item:last-child { border-bottom: none; }
  .list-option { width: 100%; background: none; border: none; border-bottom: 1px solid var(--divider-color); text-align: left;
                 color: var(--primary-text-color); }
  .list-option ha-icon { color: var(--primary-color); }
  .settings-h2 { margin-top: 28px; }
  .title-row { display: flex; gap: 8px; margin-top: 8px; }
  .title-row input { flex: 1; }
  .settings-list { margin-top: 12px; border-radius: 12px; background: var(--card-background-color); padding: 0 12px; }
  .item input { width: 20px; height: 20px; accent-color: var(--primary-color); flex: none; }
`;

// After an update the browser can load a second copy of this file; keep the first one.
if (!customElements.get("recipes-panel")) customElements.define("recipes-panel", RecipesPanel);
