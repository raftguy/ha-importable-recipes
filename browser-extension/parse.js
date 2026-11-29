// schema.org Recipe (JSON-LD) -> ha-recipes import item. No network here.
(function (root) {
  "use strict";
  const TAGS = ["breakfast", "lunch", "dinner", "dessert", "snack"];
  const FR = "½¼¾⅓⅔⅛⅜⅝⅞";
  const ONE = `(?:\\d+\\s*[${FR}]|[${FR}]|\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?)`;
  const LEAD = new RegExp(`^\\s*(${ONE}(?:\\s*(?:-|–|to)\\s*${ONE})?)\\s+(.*)$`, "i");
  // HA understands these unicode fractions; map the rest to text.
  const SIMPLE = { "⅜": "3/8", "⅝": "5/8", "⅞": "7/8" };
  // Matched case-insensitively ("Tablespoons", "TBSP"), except T (tablespoon) and t (teaspoon) below.
  const UNITS = [
    "cups?", "c\\.", "tablespoons?", "tbsps?\\.?", "tbs\\.?", "teaspoons?", "tsps?\\.?",
    "grams?", "g", "kilograms?", "kg", "milliliters?", "millilitres?", "ml", "liters?", "litres?", "l", "dl", "cl",
    "ounces?", "oz\\.?", "fl\\.? oz\\.?", "pounds?", "lbs?\\.?", "pints?", "quarts?", "qts?\\.?", "gallons?",
    "pinch(?:es)?", "dash(?:es)?", "cloves?", "cans?", "tins?", "jars?", "packages?", "pkgs?\\.?", "packets?",
    "slices?", "sticks?", "sprigs?", "bunch(?:es)?", "heads?", "stalks?", "handfuls?", "pieces?",
  ];
  const UNIT_I = new RegExp(`^(${UNITS.join("|")})(?=[\\s,(\\[/]|$)\\s*(?:of\\s+)?(.*)$`, "i");
  const UNIT_T = /^(T|t)(?=[\s,(\[/]|$)\s*(?:of\s+)?(.*)$/; // T = tablespoon, t = teaspoon: case matters
  const UNIT = { exec: (str) => UNIT_T.exec(str) || UNIT_I.exec(str) };
  // A measure on its own, for the second format sites give: "320ml", "1 ¼ cups", "6 TBSP".
  const MEASURE_I = new RegExp(`^(${ONE}(?:\\s*(?:-|–|to)\\s*${ONE})?)\\s*(${UNITS.join("|")})\\.?$`, "i");
  const MEASURE_T = new RegExp(`^(${ONE}(?:\\s*(?:-|–|to)\\s*${ONE})?)\\s*(T|t)$`);
  const MEASURE = { exec: (str) => MEASURE_T.exec(str) || MEASURE_I.exec(str) };
  const METRIC = /^(g|grams?|kg|kilograms?|ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|dl|cl)$/i;
  const US = /^(cups?|c|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|T|t|ounces?|oz|fl\.? oz|pounds?|lbs?|pints?|quarts?|qts?|gallons?|sticks?)$/i;
  const system = (unit) => (METRIC.test(unit) ? "metric" : US.test(unit) ? "us" : null);

  function text(v) {
    if (v == null) return "";
    if (Array.isArray(v)) return v.map(text).filter(Boolean).join(", ");
    if (typeof v === "object") return text(v.text || v.name || "");
    const s = String(v);
    const el = root.document ? root.document.createElement("textarea") : null;
    let out = s.replace(/<[^>]*>/g, " ");
    if (el) { el.innerHTML = out; out = el.value; }
    return out.replace(/\s+/g, " ").trim();
  }

  function isRecipe(node) {
    const t = node && node["@type"];
    return t === "Recipe" || (Array.isArray(t) && t.includes("Recipe"));
  }

  function findRecipes(data, out = []) {
    if (!data || typeof data !== "object") return out;
    if (Array.isArray(data)) { data.forEach((d) => findRecipes(d, out)); return out; }
    if (isRecipe(data)) out.push(data);
    if (data["@graph"]) findRecipes(data["@graph"], out);
    if (data.mainEntity) findRecipes(data.mainEntity, out);
    return out;
  }

  function minutes(iso) {
    const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i.exec(String(iso || "").trim());
    if (!m) return null;
    const n = (+m[1] || 0) * 1440 + (+m[2] || 0) * 60 + (+m[3] || 0);
    return n > 0 && n <= 1440 ? n : null;
  }

  function servings(y) {
    const all = Array.isArray(y) ? y : [y];
    for (const v of all) {
      const m = /(\d+)/.exec(String(v == null ? "" : v));
      if (m) return Math.max(1, Math.min(50, +m[1]));
    }
    return null;
  }

  function cleanAmount(a) {
    a = a.replace(/\s*(?:–|to)\s*/gi, "-").replace(/\s*-\s*/g, "-");
    a = a.replace(/[⅜⅝⅞]/g, (c) => " " + SIMPLE[c]).replace(/(\d)\s+([½¼¾⅓⅔⅛])/g, "$1$2").trim();
    return a.replace(/\s+/g, " ");
  }

  function measure(str) {
    const m = MEASURE.exec(str.trim());
    if (!m) return null;
    const unit = m[2].replace(/\.$/, "");
    return { amount: cleanAmount(m[1]), unit, sys: system(unit) };
  }

  // units: "" keeps the line as written; "us" or "metric" picks that one when the site gives both.
  function ingredient(line, units = "") {
    line = text(line).replace(/^[-•*]\s*/, "");
    if (!line) return null;
    // "1 and 1/3", "1-1/2", "1 ½" and the fraction slash "1⁄3" are all one mixed number.
    line = line.replace(/\u2044/g, "/")
      .replace(/^(\d+)\s*(?:and|&|\+)\s*(\d+\/\d+|[½¼¾⅓⅔⅛⅜⅝⅞])/i, "$1 $2")
      .replace(/^(\d+)-(\d+\/\d+)(?=\s)/, "$1 $2")
      .replace(/^(\d+)\s+and\s+a\s+half\b/i, "$1½");
    // "[227g] ½ cup butter": a second measure in front.
    let alt = null;
    const pre = /^[\[(]\s*([^\])]+?)\s*[\])]\s*/.exec(line);
    if (pre && measure(pre[1])) { alt = measure(pre[1]); line = line.slice(pre[0].length); }
    const m = LEAD.exec(line);
    if (!m) return line; // no amount: plain text
    let rest = m[2];
    let unit = "";
    const u = UNIT.exec(rest);
    if (u && u[2]) { unit = u[1].replace(/\.$/, "").replace(/\.\s/, " "); rest = u[2]; }
    let amount = cleanAmount(m[1]);
    const sys = system(unit);
    if (sys && units) {
      // "(320ml) warm water", "/ 1 1/4 cup chocolate", "[1 ¼ cups] dark chocolate", or "butter (6 tbsp)" at the end.
      // "/ 1 1/4 cup chocolate": take the longest run of words after the slash that is a measure.
      const slash = /^\/\s*/.exec(rest);
      if (slash) {
        const words = rest.slice(slash[0].length).split(/\s+/);
        for (let n = Math.min(4, words.length - 1); n >= 1 && !alt; n--) {
          const x = measure(words.slice(0, n).join(" "));
          if (x && x.sys && x.sys !== sys) { alt = x; rest = words.slice(n).join(" "); }
        }
      }
      const patterns = [/^[\[(]\s*([^\])]+?)\s*[\])]\s*/, /\s*[\[(]\s*([^\])]+?)\s*[\])]\s*$/];
      for (const re of patterns) {
        if (alt) break;
        const x = re.exec(rest);
        if (x && measure(x[1]) && measure(x[1]).sys && measure(x[1]).sys !== sys) {
          alt = measure(x[1]);
          rest = (rest.slice(0, x.index) + " " + rest.slice(x.index + x[0].length)).trim();
        }
      }
      if (alt && alt.sys && alt.sys !== sys && alt.sys === units) {
        amount = alt.amount;
        unit = alt.unit;
      }
    } else if (alt && !units) {
      rest = `${rest} (${alt.amount} ${alt.unit})`;
    }
    return { amount, unit, name: rest.replace(/\s+/g, " ").replace(/^,\s*/, "").trim() };
  }

  function steps(ins, out = []) {
    if (!ins) return out;
    if (typeof ins === "string") {
      const s = text(ins);
      // One big text block: split on line breaks or numbered sentences.
      String(ins).split(/\n+|<br\s*\/?>|<\/p>|<\/li>/i).map(text).filter(Boolean)
        .forEach((x) => out.push(x.replace(/^\d+[.)]\s*/, "")));
      if (!out.length && s) out.push(s);
      return out;
    }
    if (Array.isArray(ins)) { ins.forEach((i) => steps(i, out)); return out; }
    if (ins.itemListElement) return steps(ins.itemListElement, out); // HowToSection
    const s = text(ins.text || ins.name || "");
    if (s) out.push(s);
    return out;
  }

  function guessTags(r) {
    const words = [text(r.recipeCategory), text(r.keywords), text(r.name)].join(" ").toLowerCase();
    const rules = [
      ["breakfast", /breakfast|brunch|pancake|waffle|oatmeal|granola|omelet/],
      ["lunch", /\blunch|sandwich|salad\b/],
      ["dinner", /dinner|main (?:course|dish)|entr[eé]e|supper/],
      ["dessert", /dessert|cake|cookie|brownie|pie\b|pudding|ice cream|tart\b/],
      ["snack", /snack|appetizer|starter|dip\b/],
    ];
    return rules.filter(([, re]) => re.test(words)).map(([t]) => t);
  }

  function image(r) {
    let img = r.image;
    if (Array.isArray(img)) img = img[0];
    if (img && typeof img === "object") img = img.url || img.contentUrl;
    return typeof img === "string" ? img : null;
  }

  function toImport(r, pageUrl) {
    const time = minutes(r.totalTime) || ((minutes(r.prepTime) || 0) + (minutes(r.cookTime) || 0)) || null;
    const ing = [].concat(r.recipeIngredient || r.ingredients || []).map(ingredient).filter(Boolean);
    return {
      title: text(r.name) || "Untitled recipe",
      servings: servings(r.recipeYield),
      time_minutes: time && time <= 1440 ? time : null,
      tags: guessTags(r),
      ingredients: ing,
      raw_ingredients: [].concat(r.recipeIngredient || r.ingredients || []).map(text).filter(Boolean),
      steps: steps(r.recipeInstructions),
      source_url: pageUrl || text(r.url) || null,
      image_url: image(r),
    };
  }

  root.RecipeParse = { findRecipes, toImport, ingredient, steps, minutes, servings, TAGS };
  if (typeof module !== "undefined") module.exports = root.RecipeParse;
})(typeof window !== "undefined" ? window : globalThis);
