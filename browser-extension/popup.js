"use strict";
const $ = (id) => document.getElementById(id);
const P = window.RecipeParse;
let recipe = null; // parsed import item
let tags = [];
let cfg = {}; // haUrl, haToken, units (read at start so the click can ask for access right away)

function status(msg, cls = "muted") {
  const el = $("status");
  el.textContent = msg;
  el.className = cls;
  el.hidden = false;
}

// Runs in the page: return the JSON-LD blocks (text only).
function grabJsonLd() {
  return {
    url: location.href,
    blocks: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
  };
}

function ingLine(i) {
  return typeof i === "string" ? i : [i.amount, i.unit, i.name].filter(Boolean).join(" ");
}

function renderTags() {
  $("tags").innerHTML = "";
  for (const t of P.TAGS) {
    const b = document.createElement("button");
    b.className = "chip" + (tags.includes(t) ? " on" : "");
    b.textContent = t[0].toUpperCase() + t.slice(1);
    b.onclick = () => {
      tags = tags.includes(t) ? tags.filter((x) => x !== t) : P.TAGS.filter((x) => x === t || tags.includes(x));
      renderTags();
    };
    $("tags").appendChild(b);
  }
}

function fill(r) {
  recipe = r;
  tags = r.tags;
  $("title").value = r.title;
  $("servings").value = r.servings || "";
  $("time").value = r.time_minutes || "";
  $("units").value = cfg.units ?? "us";
  fillIngredients();
  $("steps").value = r.steps.join("\n");
  $("counts").textContent = `${r.ingredients.length} ingredients · ${r.steps.length} steps (check or edit)`;
  $("thumb").src = r.image_url || "";
  $("photo").checked = !!r.image_url;
  $("photo").disabled = !r.image_url;
  renderTags();
  $("recipe").hidden = false;
  $("status").hidden = true;
}

function fillIngredients() {
  const units = $("units").value;
  const raw = recipe.raw_ingredients && recipe.raw_ingredients.length ? recipe.raw_ingredients : recipe.ingredients.map(ingLine);
  $("ing").value = raw.map((l) => P.ingredient(l, units)).filter(Boolean).map(ingLine).join("\n");
}

$("units").onchange = () => {
  cfg.units = $("units").value;
  chrome.storage.local.set({ units: cfg.units });
  if (recipe) fillIngredients();
};

function item() {
  const lines = (id) => $(id).value.split("\n").map((s) => s.trim()).filter(Boolean);
  const n = (id) => parseInt($(id).value, 10) || null;
  return {
    title: $("title").value.trim() || recipe.title,
    servings: n("servings") ? Math.max(1, Math.min(50, n("servings"))) : null,
    time_minutes: n("time") ? Math.min(1440, n("time")) : null,
    tags,
    ingredients: lines("ing").map((l) => P.ingredient(l, $("units").value)).filter(Boolean),
    steps: lines("steps"),
    source_url: recipe.source_url,
  };
}

// The photo is fetched here, in the browser, and sent as base64 (HA never goes to the web).
async function photoBase64() {
  if (!$("photo").checked || !recipe.image_url) return null;
  const resp = await fetch(recipe.image_url);
  if (!resp.ok) throw new Error(`photo: ${resp.status}`);
  const bmp = await createImageBitmap(await resp.blob());
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = new OffscreenCanvas(Math.round(bmp.width * scale), Math.round(bmp.height * scale));
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.85 });
  return await new Promise((ok) => {
    const fr = new FileReader();
    fr.onload = () => ok(fr.result);
    fr.readAsDataURL(blob);
  });
}

function origin(u) {
  try { return new URL(u).origin + "/*"; } catch (e) { return null; }
}

// Must be called straight from the click (user gesture).
function askAccess(extra) {
  const origins = [$("photo").checked ? origin(recipe.image_url) : null, ...extra].filter(Boolean);
  return origins.length ? chrome.permissions.request({ origins }) : Promise.resolve(true);
}

async function withPhoto() {
  const it = item();
  try {
    const photo = await photoBase64();
    if (photo) it.photo_base64 = photo;
  } catch (e) {
    status(`Couldn't get the photo (${e.message}); continuing without it.`, "err");
  }
  return it;
}

$("send").onclick = async () => {
  const { haUrl, haToken } = cfg;
  if (!haUrl || !haToken) {
    $("settingsBox").open = true;
    status("Add your Home Assistant URL and token first.", "err");
    return;
  }
  if (!(await askAccess([origin(haUrl)]))) return status("Access was not allowed.", "err");
  $("send").disabled = true;
  status("Sending…");
  try {
    const it = await withPhoto();
    const resp = await fetch(`${haUrl.replace(/\/+$/, "")}/api/services/recipes/import?return_response`, {
      method: "POST",
      headers: { Authorization: `Bearer ${haToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ recipes: [it] }),
    });
    const body = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(body.message || `${resp.status} ${resp.statusText}`);
    const r = body.service_response || {};
    if (r.created?.length) status(`Added "${it.title}" to Home Assistant.`, "ok");
    else if (r.skipped?.length) status(`"${it.title}" is already in Home Assistant (same name), so it was skipped.`, "err");
    else status(`Not added: ${r.errors?.[0]?.error || "unknown error"}`, "err");
  } catch (e) {
    status(`Send failed: ${e.message}`, "err");
  }
  $("send").disabled = false;
};

$("file").onclick = async () => {
  await askAccess([]);
  const it = await withPhoto();
  const data = { format: "ha-recipes-import", version: 1, recipes: [it] };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `${it.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "recipe"}.json`;
  a.click();
  status("Saved. Upload it with Import in the HA Recipes panel.", "ok");
};

$("saveSettings").onclick = async () => {
  const haUrl = $("haUrl").value.trim();
  const o = origin(haUrl);
  if (!o) return status("That URL doesn't look right.", "err");
  await chrome.permissions.request({ origins: [o] });
  cfg = { ...cfg, haUrl, haToken: $("haToken").value.trim() };
  await chrome.storage.local.set(cfg);
  $("settingsBox").open = false;
  status("Settings saved.", "ok");
  if (recipe) setTimeout(() => ($("status").hidden = true), 1500);
};

(async function init() {
  const s = (cfg = await chrome.storage.local.get(["haUrl", "haToken", "units"]));
  $("haUrl").value = s.haUrl || "";
  $("haToken").value = s.haToken || "";
  if (!s.haUrl) $("settingsBox").open = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: grabJsonLd });
    const found = [];
    for (const b of result.blocks) {
      try { P.findRecipes(JSON.parse(b), found); } catch (e) { /* bad JSON on the page */ }
    }
    if (!found.length) return status("No recipe data found on this page. Most recipe sites have it; try the recipe's own page (not a list).");
    fill(P.toImport(found[0], result.url));
  } catch (e) {
    status(`Can't read this page (${e.message}).`, "err");
  }
})();
