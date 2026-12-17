import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import {
  applyProductInventoryPermission,
  toProductEditorProduct,
  toPublicCatalogProduct,
} from "../functions/_lib/catalog-access.js";
import { availabilityFor } from "../functions/_lib/inventory.js";
import { detectImageType, parseProductForm, parseProductDetails } from "../functions/_lib/products.js";
import { hasPermission } from "../functions/_lib/platform.js";
import { onRequestGet as getAdminDashboard } from "../functions/api/admin/dashboard.js";
import { onRequestGet as getAdminInventory } from "../functions/api/admin/inventory.js";
import { onRequestGet as getAdminQuoteDetails } from "../functions/api/admin/quotes/[id].js";
import { ApiError, errorResponse, json } from "../functions/_lib/http.js";
import {
  normalizeInventoryText,
  parseInventoryWorkbook,
} from "../functions/_lib/xlsx.js";
import { sanitizedInventoryWorkbook } from "./fixtures/sanitized-inventory.mjs";

const tests = [];
function test(name, callback) {
  tests.push({ name, callback });
}

test("availability rules use only real quantity and configured thresholds", () => {
  assert.equal(availabilityFor(12, null, "current"), "in_stock");
  assert.equal(availabilityFor(3, 5, "current"), "low_stock");
  assert.equal(availabilityFor(0, 5, "current"), "out_of_stock");
  assert.equal(availabilityFor(null, null, "current"), "contact");
  assert.equal(availabilityFor(10, null, "unavailable"), "unavailable");
});

test("public product projection excludes all inventory values and report metadata", () => {
  const projected = toPublicCatalogProduct({
    id: "regulator-1",
    name: "Gas regulator",
    brand: "ESKA",
    category: "regulators",
    model: "ESKA-40",
    sku: "SKU-40",
    internalId: "CAT-40",
    availability: {
      status: "in_stock",
      quantity: 987654321,
      reportMonth: 9,
      reportYear: 2026,
      source: "private-workbook.xlsx",
    },
    lowStockThreshold: 4,
    publicQuantity: true,
    availabilityOverride: "out_of_stock",
    overrideReason: "internal note",
    overrideExpiresAt: "2026-10-01T00:00:00.000Z",
    workbookCodes: ["WORKBOOK-40"],
    inventoryMapped: true,
  });
  assert.equal(projected.name, "Gas regulator");
  assert.equal(projected.model, "ESKA-40");
  assert.equal("availability" in projected, false);
  assert.equal("lowStockThreshold" in projected, false);
  assert.equal("publicQuantity" in projected, false);
  assert.equal("availabilityOverride" in projected, false);
  assert.equal("workbookCodes" in projected, false);
  assert.doesNotMatch(JSON.stringify(projected), /987654321|private-workbook|WORKBOOK-40|internal note/);
});

test("product editors receive catalog fields without inventory details", () => {
  const projected = toProductEditorProduct({
    id: "regulator-1",
    name: "Gas regulator",
    availability: { status: "low_stock", quantity: 3 },
    lowStockThreshold: 5,
    publicQuantity: true,
    availabilityOverride: "in_stock",
    overrideReason: "internal note",
    overrideExpiresAt: "2026-10-01T00:00:00.000Z",
    workbookCodes: ["WORKBOOK-40"],
    inventoryMapped: true,
  });
  assert.equal(projected.name, "Gas regulator");
  for (const key of ["availability", "lowStockThreshold", "publicQuantity", "availabilityOverride", "overrideReason", "overrideExpiresAt", "workbookCodes", "inventoryMapped"]) {
    assert.equal(key in projected, false, `${key} must be private`);
  }
});

test("only inventory-capable roles can view or change inventory settings", () => {
  assert.equal(hasPermission({ platformRole: "administrator" }, "inventory"), true);
  assert.equal(hasPermission({ platformRole: "inventory_manager" }, "inventory"), true);
  assert.equal(hasPermission({ platformRole: "product_editor" }, "inventory"), false);
  assert.equal(hasPermission({ platformRole: "sales" }, "inventory"), false);
  assert.equal(hasPermission({ platformRole: "viewer" }, "inventory"), false);

  const details = {
    lowStockThreshold: 0,
    publicQuantity: true,
    availabilityOverride: "out_of_stock",
    overrideReason: "forged change",
    overrideExpiresAt: null,
  };
  const existing = {
    low_stock_threshold: 7,
    public_quantity: 1,
    availability_override: "low_stock",
    override_reason: "authorized note",
    override_expires_at: "2026-10-01T00:00:00.000Z",
  };
  const restricted = applyProductInventoryPermission(details, existing, false);
  assert.equal(restricted.lowStockThreshold, 7);
  assert.equal(restricted.publicQuantity, false);
  assert.equal(restricted.availabilityOverride, "low_stock");
  assert.equal(restricted.overrideReason, "authorized note");
  assert.equal(restricted.overrideExpiresAt, existing.override_expires_at);

  const authorized = applyProductInventoryPermission(details, existing, true);
  assert.equal(authorized.lowStockThreshold, 0);
  assert.equal(authorized.availabilityOverride, "out_of_stock");
  assert.equal(authorized.publicQuantity, false);
});

test("inventory endpoint denies staff without inventory capability", async () => {
  const response = await getAdminInventory({
    env: {},
    data: { editor: { platformRole: "product_editor" } },
  });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, "forbidden");
});

test("dashboard omits inventory analytics from staff without inventory capability", async () => {
  const queries = [];
  const db = {
    prepare(query) {
      queries.push(query);
      return {
        first: async () => query.includes("COUNT(*) AS products")
          ? { products: 4, published: 3, brands: 2 }
          : { total: 0, new_count: 0, in_progress: 0, quoted: 0, accepted: 0, completed: 0 },
        all: async () => ({ results: [] }),
      };
    },
  };
  const response = await getAdminDashboard({
    env: { DB: db },
    data: { editor: { platformRole: "sales" } },
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.inventory, null);
  assert.equal(body.latestReport, null);
  assert.deepEqual(body.importHistory, []);
  assert.equal(queries.some((query) => /product_inventory|inventory_imports|inventory_mappings/.test(query)), false);
});

test("sales quotation view omits current and historical inventory status", async () => {
  const queries = [];
  const db = {
    prepare(query) {
      queries.push(query);
      const statement = {
        bind() { return statement; },
        first: async () => ({ id: "quote-1", reference: "AZQ-202609-000001" }),
        all: async () => query.includes("FROM quotation_items")
          ? { results: [{ id: 1, product_id: "p1", product_name: "Regulator", quantity: 2, requirements: "" }] }
          : { results: [] },
      };
      return statement;
    },
  };
  const response = await getAdminQuoteDetails({
    env: { DB: db },
    data: { editor: { platformRole: "sales" } },
    params: { id: "quote-1" },
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.items[0].quantity, 2);
  assert.equal("inventoryStatusAtSubmission" in body.items[0], false);
  assert.equal("currentInventoryStatus" in body.items[0], false);
  assert.equal(queries.some((query) => /product_inventory|availability_status/.test(query)), false);
});

test("Azerbaijani inventory names normalize deterministically", () => {
  assert.equal(normalizeInventoryText("  Son Anbar Qalığı  "), "son anbar qaligi");
  assert.equal(normalizeInventoryText("FMG — Qaz Sayğacı"), "fmg qaz saygaci");
});

test("sanitized workbook detects C, D and AO and validates quantities", async () => {
  const bytes = sanitizedInventoryWorkbook();
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  const workbook = await parseInventoryWorkbook(buffer);
  assert.deepEqual(workbook.headers, {
    productNameColumn: 3,
    productCodeColumn: 4,
    finalQuantityColumn: 41,
  });
  assert.equal(workbook.rows.length, 9);
  assert.equal(workbook.rows.find((row) => row.rowNumber === 2).quantity, 12);
  assert.equal(workbook.rows.find((row) => row.rowNumber === 3).quantity, 0);
  assert.ok(workbook.rows.find((row) => row.rowNumber === 5).warnings.includes("missing_code"));
  assert.equal(workbook.rows.find((row) => row.rowNumber === 6).validationStatus, "invalid");
  assert.equal(workbook.rows.find((row) => row.rowNumber === 8).validationStatus, "invalid");
});

test("unsafe or incomplete ZIP files are rejected as workbooks", async () => {
  const bytes = sanitizedInventoryWorkbook();
  const { unzipSync, zipSync } = await import("../functions/_vendor/fflate.js");
  const entries = unzipSync(bytes);
  delete entries["xl/workbook.xml"];
  const broken = zipSync(entries);
  await assert.rejects(
    parseInventoryWorkbook(broken.buffer.slice(broken.byteOffset, broken.byteOffset + broken.byteLength)),
    /complete and valid/,
  );
});

test("image validation uses file signatures", () => {
  assert.equal(detectImageType(Uint8Array.from([0xff, 0xd8, 0xff, 0x00]).buffer), "image/jpeg");
  assert.equal(detectImageType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).buffer), "image/png");
  assert.equal(detectImageType(new TextEncoder().encode("not-an-image").buffer), null);
});

test("public language configuration excludes the removed Iranian language", async () => {
  const source = await readFile(new URL("../i18n.js", import.meta.url), "utf8");
  const languageBlock = source.slice(source.indexOf("const languages"), source.indexOf("const aboutImages"));
  assert.doesNotMatch(languageBlock, /id:\s*["']fa["']/);
  for (const language of ["az", "en", "tr", "ru", "ka"]) {
    assert.match(languageBlock, new RegExp(`id:\\s*["']${language}["']`));
  }
});

test("catalogue markup retains cached-script hooks and versions its assets together", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const admin = await readFile(new URL("../admin.html", import.meta.url), "utf8");
  for (const id of ["product-grid", "hero-product-count", "hero-report-date", "catalog-report-note", "modal-availability", "modal-report-date", "availability-filter"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  const versions = [...`${html}\n${admin}`.matchAll(/(?:styles\.css|system\.css|plex\.css|equipment-media\.js|catalogue-imports\.js|script\.js|i18n\.js|admin\.(?:css|js)|hero-3d\.(?:css|js)|icons\.js)\?v=([^"\s]+)/g)].map((match) => match[1]);
  assert.equal(versions.length, 16);
  assert.equal(new Set(versions).size, 1);
  assert.notEqual(versions[0], "20260720-platform-v1");
});

test("anonymous session probes stay private and leave the normal session endpoint protected", async () => {
  // Pages bundles the JSON seeds used by auth. Isolate that dependency in Node.
  const source = await readFile(new URL("../functions/api/auth/session.js", import.meta.url), "utf8");
  const handler = source.slice(source.indexOf("export async function onRequestGet")).replace(/^export /, "");
  const getSession = runInNewContext(handler + "\nonRequestGet", {
    URL, json, errorResponse,
    getSessionToken: request => request.headers.get("cookie"),
    authenticate: async () => { throw new ApiError(401, "Sign in required", "sign_in_required"); },
  });
  const url = "https://example.test/api/auth/session";
  const response = await getSession({ request: new Request(url + "?optional=1"), env: {} });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("set-cookie"), null);
  assert.deepEqual(await response.json(), { editor: null });

  for (const request of [
    new Request(url),
    new Request(url + "?optional=1", { headers: { Cookie: "aztexnogaz_editor=expired" } }),
  ]) {
    const strict = await getSession({ request, env: {} });
    assert.equal(strict.status, 401);
    assert.equal((await strict.json()).code, "sign_in_required");
  }
});

test("catalogue image variants exist for the seed and leave uploaded photo URLs intact", async () => {
  const source = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const helpers = source.slice(source.indexOf("function productImage("), source.indexOf("function productCard("));
  const imageFor = runInNewContext(helpers + "\nproductImage");
  const products = JSON.parse(await readFile(new URL("../data/products.json", import.meta.url), "utf8"));
  for (const { image } of products) {
    const thumbnail = await readFile(new URL("../" + imageFor(image, true), import.meta.url));
    const detail = await readFile(new URL("../" + imageFor(image), import.meta.url));
    assert.equal(detectImageType(thumbnail), "image/webp", image);
    assert.ok(detectImageType(detail), image);
  }
  const upload = "/media/test-file.jpg?v=123";
  assert.equal(imageFor(upload), upload);
  assert.equal(imageFor(upload, true), upload);
});

test("the refinery opens automatically with opt-in sound and a pause control", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const start = html.indexOf('<section class="hero"');
  const hero = html.slice(start, html.indexOf("</section>", start));
  assert.equal((hero.match(/class="hero-slide"/g) || []).length, 3);
  assert.equal((hero.match(/<video\b/g) || []).length, 1);
  assert.match(hero, /data-slide="0"/);
  assert.match(hero, /srcset="film\/dusk-compact\.webp"[^>]*>\s*<img class="hero-photo film-poster" src="film\/dusk-wide\.webp"/);
  assert.match(hero, /<div class="hero-slide">\s*<p class="eyebrow"><a href="#about">Azerbaijan · Since 2016/);
  const loop = hero.match(/<video id="refinery-loop"[^>]*><\/video>/)?.[0] || "";
  for (const attr of ["autoplay", "muted", "playsinline", "loop", 'preload="none"', 'aria-hidden="true"', 'tabindex="-1"', "disablepictureinpicture"]) {
    assert.ok(loop.includes(" " + attr), attr);
  }
  assert.doesNotMatch(loop, /\ssrc=|\scontrols/);
  assert.match(hero, /id="sound-toggle"[^>]+aria-controls="refinery-loop" data-score="film\/dusk-score\.m4a" data-muted="true"/);
  assert.doesNotMatch(hero, /hero-equipment|erg-h1-studio|data-inspect=/);
  assert.match(hero, /id="film-playback"[^>]+aria-controls="refinery-loop"/);
  assert.equal((hero.match(/<button\b/g) || []).length, 4);
  assert.doesNotMatch(html, /id="(?:watch-film|motion-toggle|brand-film)"/);
  assert.doesNotMatch(hero, /<audio\b/);
});

test("the phone speaker toggles the inline video directly during the tap", async () => {
  const script = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const sound = script.slice(script.indexOf("function initializeMobileFilmSound("),
    script.indexOf("function initializeHighlights()"));
  const toggle = Object.assign(new EventTarget(), {
    dataset: {}, setAttribute(name, value) { this[name] = value; }
  });
  const calls = [];
  const video = Object.assign(new EventTarget(), {
    muted: true, paused: true, classList: { contains: () => true, add() {}, remove() {} },
    canPlayType: () => "probably", hasAttribute(name) { return Boolean(this[name]); },
    play() { calls.push(this.muted); this.paused = false; return Promise.resolve(); }
  });
  const hero = { querySelector: selector => ({
    ".film-poster": { hidden: false }, "#refinery-loop": video, "#sound-toggle": toggle
  })[selector] };
  runInNewContext(sound + "initializeRefineryFilm(hero, { matches: true });", {
    hero, document: new EventTarget(), window: new EventTarget(), navigator: {},
    matchMedia: () => new EventTarget(), t: key => key
  });
  assert.equal(video.src, "film/dusk-compact-sound.mp4");
  assert.deepEqual(calls, [true]);
  assert.equal(toggle.hidden, false);
  toggle.dispatchEvent(new Event("click"));
  assert.deepEqual(calls, [true, false]);
  assert.equal(toggle["aria-label"], "Mute film");
  toggle.dispatchEvent(new Event("click"));
  assert.ok(video.muted && !video.paused);
  assert.equal(toggle["aria-label"], "Unmute film");
  assert.equal(calls.length, 2);
});

test("refinery media stays within the page budgets and Pages file limit", async () => {
  async function checkFile(name, maxKiB) {
    const file = await stat(new URL("../film/" + name, import.meta.url));
    assert.ok(file.isFile() && file.size > 0 && file.size < maxKiB * 1024, name);
  }
  for (const size of ["wide", "compact"]) {
    await checkFile(`dusk-${size}.webp`, size === "wide" ? 180 : 85);
    for (const format of ["mp4", "webm"]) {
      const budget = size === "wide" ? 5120 : 2560;
      await checkFile(`dusk-${size}.${format}`, budget);
      const phone = `dusk-${size}-sound.${format}`;
      await checkFile(phone, budget);
      const bytes = await readFile(new URL("../film/" + phone, import.meta.url));
      const audioMarkers = format === "mp4" ? ["soun", "mp4a"] : ["A_OPUS", "OpusHead"];
      for (const tag of audioMarkers) assert.ok(bytes.includes(tag), phone + " missing " + tag);
    }
  }
  await checkFile("dusk-score.m4a", 480);
  await checkFile("aztexnoqaz.mp4", 25 * 1024);
});

async function readGalleryModel(file, name) {
  const path = "../assets/3d/gallery/" + file + ".glb";
  const glb = await readFile(new URL(path, import.meta.url));
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.readUInt32LE(8), glb.length);
  assert.ok(glb.length <= 1.5 * 1024 * 1024, file);
  const manifest = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  const roots = manifest.scenes[manifest.scene].nodes.map(id => manifest.nodes[id].name);
  assert.deepEqual(roots, [name]);
  return manifest;
}

test("the gallery keeps every original film exterior, study and artwork, with six matching open views", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const viewer = await readFile(new URL("../hero-3d.js", import.meta.url), "utf8");
  const triangles = [91496, 71274, 45380, 37426, 95180, 34978];
  const plates = [0, 7, 8, 1, 0, 1];
  const movingParts = ["ERG_SECTION_FRONT_ASSEMBLY", "MACBAT_HINGE", "EK280_COVER"];
  const models = runInNewContext(viewer.slice(viewer.indexOf("const chapters ="), viewer.indexOf("const copy =")) + "chapters");
  const chapters = [...html.matchAll(/data-chapter="(\d+)"/g)].map(match => Number(match[1]));
  assert.match(html, /id="film-heading">Featured equipment<\/h2>/);
  assert.ok(html.includes('class="gallery-catalog" href="#products"'));
  assert.equal(models.length, 6);
  assert.equal(new Set(models.map(model => model.file)).size, 6);
  assert.deepEqual(chapters, [0, 1, 2, 3, 4, 5]);
  const copy = runInNewContext(viewer.slice(viewer.indexOf("const copy ="), viewer.indexOf("const languageCopy =")) + "copy");
  for (const language of ["az", "en", "tr", "ru", "ka"]) {
    const { outside, inside, keys, description, variant, conceptual, exterior, cad } = copy[language];
    assert.ok(description.includes("AzTexnoQaz"));
    assert.ok(variant.includes("EGV 1032"));
    assert.equal(new Set([variant, conceptual, exterior, cad]).size, 4);
    assert.equal(outside.length, models.length);
    assert.equal(inside.length, models.filter(model => model.mode !== "exterior").length);
    assert.ok([...outside, ...inside, keys].every(text => text.trim().length > 0));
  }
  assert.ok(html.includes(copy.en.description));
  for (const index of chapters) {
    const model = models[index];
    const gltf = await readGalleryModel(model.file, model.key);
    const parts = gltf.meshes.flatMap(mesh => mesh.primitives);
    const count = parts.reduce((sum, part) => sum + gltf.accessors[part.indices].count / 3, 0);
    assert.equal(count, triangles[index], model.title);
    const mapped = parts.filter(part => gltf.materials[part.material].pbrMetallicRoughness.baseColorTexture);
    assert.equal(mapped.length, plates[index]);
    assert.ok(mapped.every(part => part.attributes.TEXCOORD_0 !== undefined));
    assert.equal(gltf.images?.length || 0, plates[index]);
    assert.ok((gltf.images || []).every(img => img.mimeType === "image/png" && img.bufferView !== undefined));
    if (index < movingParts.length) {
      const study = await readGalleryModel(model.file + "-interior", model.key);
      assert.ok(study.nodes.some(node => node.name === movingParts[index]), model.title);
    }
    const variants = ["chapter", "thumb", "opening"];
    if (index < movingParts.length) variants.push("interior");
    for (const variant of variants) {
      const path = `../assets/3d/gallery/${variant}-${index + 1}.webp`;
      const bytes = await readFile(new URL(path, import.meta.url));
      assert.equal(detectImageType(bytes), "image/webp", path);
      if (variant === "thumb") {
        const version = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
        assert.ok(html.includes(`data-thumb="${path.slice(3)}?v=${version}"`), path);
      }
    }
  }
  const version = html.match(/hero-3d\.js\?v=([^"]+)/)[1];
  assert.ok(viewer.includes(`gallery/product-studio.js?v=${version}`));
  assert.ok(viewer.includes('"assets/3d/gallery/" + variant'));
  const studio = await readFile(new URL("../gallery/product-studio.js", import.meta.url), "utf8");
  assert.ok(studio.includes("styleExterior(root)"));
});

test("all six products have an interior interval and return to the exterior at the boundary", async () => {
  const viewer = await readFile(new URL("../hero-3d.js", import.meta.url), "utf8");
  const code = viewer.slice(viewer.indexOf("function showingInterior()"), viewer.indexOf("function syncInterior()"));
  const list = viewer.slice(viewer.indexOf("const chapters ="), viewer.indexOf("const copy ="));
  const inside = runInNewContext(list + code + `
    let activeChapter, progress;
    (index, local) => {
      activeChapter = index;
      progress = (index + local) / chapters.length;
      return showingInterior();
    }`);
  for (let index = 0; index < 6; index++) {
    assert.equal(inside(index, 0), false);
    assert.equal(inside(index, 0.61), true);
    assert.equal(inside(index, 1), false);
  }
});

test("articulation boundaries match complete indexed triangles in each film mesh", async () => {
  const { partitions } = await import("../gallery/partitions.js");
  const viewer = await readFile(new URL("../hero-3d.js", import.meta.url), "utf8");
  const assembly = await readFile(new URL("../gallery/assemblies.js", import.meta.url), "utf8");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const version = html.match(/hero-3d\.js\?v=([^"]+)/)[1];
  assert.ok(viewer.includes("gallery/assemblies.js?v=" + version));
  assert.ok(assembly.includes("partitions.js?v=" + version));
  const models = runInNewContext(viewer.slice(viewer.indexOf("const chapters ="), viewer.indexOf("const copy =")) + "chapters");
  for (const {file,key} of models) {
    const data = await readGalleryModel(file,key);
    const sizes = new Map(data.meshes[0].primitives.map(p =>
      [data.materials[p.material].name, data.accessors[p.indices].count]));
    const map = partitions[file];
    for (const [material,plan] of Object.entries(map)) {
      assert.ok(sizes.has(material));
      if (typeof plan === "string") continue;
      let end = 0;
      for (const [a,b] of plan) {
        assert.ok(a>=end && b>a && a%3===0 && b%3===0 && b<=sizes.get(material), file + " " + material);
        end = b;
      }
    }
    for (const name of sizes.keys()) {
      if (name.startsWith("Plate_")) assert.ok(["door","hood","bonnet"].includes(map[name]));
    }
  }
});

test("reversing a partly open assembly keeps its pose and never swaps the loaded product", async () => {
  const code = await readFile(new URL("../hero-3d.js", import.meta.url), "utf8");
  const body = code.slice(code.indexOf("function animateChapter("),code.indexOf("function updateScene()"));
  const helpers = code.slice(code.indexOf("const clamp ="),code.indexOf("let THREE,"));
  const aperture = code.slice(code.indexOf("function aperture("),code.indexOf("async function prepareMechanism("));
  const models = code.slice(code.indexOf("const chapters ="),code.indexOf("const copy ="));
  let now=100;
  const rig = {parts:{door:{}},fraction:0,setOpen(value){this.current=value;}};
  const holder = {uuid:"same", userData:{rig}};
  const run = runInNewContext(helpers + aperture + models + "let lastFrame=0;" + body + "animateChapter", {
    performance:{now:()=>now}, view:{yaw:0,pitch:0}, shell:{getAttribute:()=>"",setAttribute(){}},
    stage:{dataset:{}}, $:()=>({hidden:true}), status:{textContent:""}, needsResize:false,
    previewMovement(){}, frameModel:object=>assert.equal(object,holder)
  });
  const frame = progress => {now+=55;run(holder,1,progress);return rig.fraction;};
  for(let i=0;i<15;i++)frame(.61);
  const mid=rig.fraction;
  assert.ok(mid>.3 && mid<.7);
  const reverse=frame(0);
  assert.ok(reverse<mid && reverse>mid-.06);
  for(let i=0;i<36;i++)frame(.61);
  assert.equal(rig.current,1);
  for(let i=0;i<36;i++)frame(0);
  assert.equal(rig.current,0);
});

test("one-finger rotation stops for pinches and cancelled touches, then resumes without a jump", async () => {
  const viewer = await readFile(new URL("../hero-3d.js", import.meta.url), "utf8");
  const code = viewer.slice(viewer.indexOf("function adjustView("), viewer.indexOf("function bindInspection()"));
  const shell = Object.assign(new EventTarget(), { clientWidth: 360, clientHeight: 280 });
  const view = { x: 0, y: 0, yaw: 0, pitch: 0, zoom: 1 };
  const noop = () => {};
  runInNewContext(code + "bindModelDrag();", {
    shell, view, window: new EventTarget(), loaded: true, staticView: false, drag: null,
    poster: { hidden: true }, detail: { getAttribute: () => "false" }, previewMovement: noop, settleMovement: noop,
    invalidate: noop, clamp: (v, min, max) => Math.min(max, Math.max(min, v))
  });
  function finger(type, x, id = 1) {
    shell.dispatchEvent(Object.assign(new Event(type), {
      pointerId: id, pointerType: "touch", isPrimary: id === 1,
      button: 0, clientX: x, clientY: 100
    }));
  }
  finger("pointerdown", 50);
  finger("pointermove", 140);
  assert.equal(view.yaw, -Math.PI / 2);
  finger("pointerdown", 240, 2);
  finger("pointermove", 190);
  assert.equal(view.yaw, -Math.PI / 2);
  finger("pointerdown", 250);
  finger("pointermove", 160);
  finger("pointercancel", 160);
  finger("pointermove", 110);
  assert.equal(view.yaw, 0);
  view.zoom = 2;
  finger("pointerdown", 50);
  finger("pointermove", 140);
  finger("pointerup", 140);
  finger("pointermove", 160);
  assert.equal(view.x, 0.5);
  assert.equal(view.yaw, 0);
});

test("late catalogue rendering restores a gallery link without overriding user input or history", async () => {
  const source = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const code = source.slice(source.indexOf("function trackSectionLink()"), source.indexOf("async function initializeSite()"));
  const window = new EventTarget();
  const location = { hash: "#scroll-sequence" };
  let visits = 0;
  const gallery = { matches: () => true, scrollIntoView: () => visits++ };
  const document = { getElementById: id => id === "scroll-sequence" ? gallery : null, querySelector: () => null };
  const navigation = { type: "navigate" };
  const performance = { getEntriesByType: () => [navigation] };
  const track = runInNewContext(code + "trackSectionLink", { window, location, document, performance, AbortController });
  track()();
  assert.equal(visits, 1);
  for (const input of ["wheel", "pointerdown", "keydown"]) {
    const align = track();
    window.dispatchEvent(new Event(input));
    align();
  }
  navigation.type = "back_forward";
  track()();
  assert.equal(visits, 1);
});

test("optional staff requests and missing report labels cannot block catalogue rendering", async () => {
  const source = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const initialization = source.slice(source.indexOf("async function initializeSite()"));
  assert.ok(initialization.indexOf("renderProducts();") < initialization.indexOf("updateCatalogFacts();"));
  assert.ok(initialization.indexOf("renderProducts();") < initialization.indexOf("checkEditorSession();"));
  assert.doesNotMatch(initialization, /await\s+checkEditorSession/);
  assert.match(source, /if \(heroReportDate\) heroReportDate\.textContent/);
  assert.match(source, /if \(catalogReportNote\) catalogReportNote\.textContent/);
});

test("login preferences retain email and device name but never the password", async () => {
  const source = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const functions = source.slice(source.indexOf("function restoreEditorLoginPreferences()"), source.indexOf("function syncEditorLoginMenu()"));
  const values = { email: {value:""}, deviceName:{value:""}, password:{value:""} };
  let stored;
  const context = {
    editorLoginPreferencesKey:"review-preferences",
    editorLoginForm:{elements:{namedItem:name=>values[name]}},
    localStorage:{setItem:(_key,value)=>{stored=value;},getItem:()=>stored},
    form:new Map([["email"," editor@example.test "],["deviceName"," Office "],["password","must-not-be-stored"]]),
  };
  runInNewContext(`${functions}\nrememberEditorLoginPreferences(form); restoreEditorLoginPreferences();`,context);
  assert.deepEqual(JSON.parse(stored),{email:"editor@example.test",deviceName:"Office"});
  assert.equal(values.email.value,"editor@example.test");
  assert.equal(values.deviceName.value,"Office");
  assert.equal(values.password.value,"");
  assert.doesNotMatch(stored,/must-not-be-stored|password/);
  context.localStorage.getItem=()=>{throw new Error("Storage blocked");};
  context.localStorage.setItem=()=>{throw new Error("Storage blocked");};
  assert.doesNotThrow(()=>runInNewContext(`${functions}\nrememberEditorLoginPreferences(form); restoreEditorLoginPreferences();`,context));
});

test("hidden editor entry retains password-manager hints and an independent shortcut", async () => {
  const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
  const source=await readFile(new URL("../script.js",import.meta.url),"utf8");
  assert.match(html,/<a[^>]+id="staff-access"[^>]+hidden>/);
  assert.match(html,/name="email"[^>]+autocomplete="username"/);
  assert.match(html,/name="password"[^>]+autocomplete="current-password"/);
  assert.match(source,/event\.ctrlKey && event\.altKey/);
  assert.match(source,/if \(!editorLoginModal\.open\) editorLoginModal\.showModal\(\)/);
  const logout=source.slice(source.indexOf("async function signOutEditor()"),source.indexOf("function clearImagePreview()"));
  assert.ok(logout.indexOf("await readApiResponse(response)")<logout.indexOf("editorSession = null"));
  assert.doesNotMatch(logout,/staffAccess.hidden = false/);
  assert.match(logout,/openEditorLogin\(\)/);
  const successfulLogout = logout.slice(0, logout.indexOf("} catch"));
  assert.match(successfulLogout, /closeEditorLogin\(\)/);
  assert.doesNotMatch(successfulLogout, /openEditorLogin\(\)/);
});

test("editor shortcuts open once on computers and never on phones or tablets", async () => {
  const source = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const functions = source.slice(source.indexOf("function supportsEditorShortcut()"), source.indexOf('document.addEventListener("keydown", handleEditorShortcut'));
  let opened = 0;
  let prevented = 0;
  const context = {
    navigator: { userAgent: "Windows", platform: "Win32", maxTouchPoints: 0 },
    window: { matchMedia: () => ({ matches: true }) },
    openEditorLogin: () => { opened += 1; },
  };
  runInNewContext(functions, context);
  const shortcut = (overrides = {}) => context.handleEditorShortcut({
    ctrlKey: true, shiftKey: true, altKey: false, metaKey: false,
    code: "KeyI", key: "I", repeat: false, isComposing: false,
    preventDefault: () => { prevented += 1; }, stopPropagation: () => {},
    ...overrides,
  });
  shortcut();
  assert.equal(opened, 1);
  assert.equal(prevented, 1);
  shortcut({ repeat: true });
  shortcut({ ctrlKey: false });
  shortcut({ altKey: true });
  shortcut({ metaKey: true });
  shortcut({ isComposing: true });
  shortcut({ code: "KeyJ", key: "j" });
  assert.equal(opened, 1);
  // The physical I key works with a non-Latin keyboard layout.
  shortcut({ key: "Ш" });
  assert.equal(opened, 2);
  // Existing staff keep their previous shortcut.
  shortcut({ shiftKey: false, altKey: true, code: "KeyE", key: "e" });
  assert.equal(opened, 3);
  shortcut({ shiftKey: false, altKey: true, code: "KeyE", key: "e", getModifierState: () => true });
  assert.equal(opened, 3);
  // Touchscreen laptops with a mouse still qualify as computers.
  context.navigator.maxTouchPoints = 10;
  shortcut();
  assert.equal(opened, 4);
  for (const navigator of [
    { userAgent: "Android", platform: "Linux", maxTouchPoints: 5 },
    { userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 5 },
    { userAgent: "iPad", platform: "iPad", maxTouchPoints: 5 },
    { userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 5 },
    { userAgent: "Mobile", userAgentData: { mobile: true } },
  ]) {
    context.navigator = navigator;
    shortcut();
    assert.equal(opened, 4);
  }
  context.navigator = { userAgent: "Linux", platform: "Linux", maxTouchPoints: 0 };
  context.window.matchMedia = () => ({ matches: false });
  shortcut();
  assert.equal(opened, 4);
});

test("references preserve all eleven supplied logos and translate every control", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const section = html.slice(html.indexOf('<section class="references-section"'),html.indexOf('<section class="contact-section"'));
  const logos = [...section.matchAll(/src="(assets\/references\/[^\"]+)" alt="([^\"]+)"/g)];
  assert.equal(logos.length,11);
  assert.equal(new Set(logos.map(logo=>logo[1])).size,11);
  assert.ok(logos.some(logo=>logo[2]==="Baku Electronics"));
  const links = [...section.matchAll(/<a class="reference-link" href="(https:\/\/[^"]+)" target="_blank" rel="noopener noreferrer">/g)];
  assert.equal(links.length, 11);
  assert.equal(new Set(links.map(link => link[1])).size, 11);
  assert.doesNotMatch(section, /references-pause|reference-motion-control/);
  assert.match(section, /id="references-toggle"/);
  const script = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const references = script.slice(script.indexOf("function initializeReferences()"));
  assert.doesNotMatch(references, /references-pause|setAttribute\("inert"/);
  assert.match(references, /link.setAttribute\("tabindex", "-1"\)/);
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /references-viewport:(?:hover|focus-within)/);
  for (const logo of logos) {
    const bytes=await readFile(new URL(`../${logo[1]}`,import.meta.url));
    assert.equal(detectImageType(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),"image/jpeg");
  }
  const translations=await readFile(new URL("../i18n.js",import.meta.url),"utf8");
  for (const key of ["References","Companies and organizations we work with.","View all","Scrolling view"]) {
    const start=translations.indexOf(`"${key}": [`);
    assert.ok(start>=0);
    const array=translations.slice(translations.indexOf("[",start),translations.indexOf("],",start)+1);
    const values=JSON.parse(array);
    assert.equal(values.length,5);
    assert.ok(values.every(value=>value.trim().length>0));
  }
});

test("editor specs retain decimal commas and lists keep technical values intact", () => {
  const product = new FormData();
  for (const [field, value] of Object.entries({
    name: "Test meter", category: "metering", brand: "Test", summary: "Test equipment",
    specs: "Range: 0,040 to 6,0 m³/h\nInterfaces: RS485, RS232", tags: "gas, meter",
    applications: "Plant A, line 1\nPlant B",
  })) product.set(field, value);
  const fields = parseProductForm(product);
  assert.deepEqual(fields.specs, ["Range: 0,040 to 6,0 m³/h", "Interfaces: RS485, RS232"]);
  assert.deepEqual(fields.tags, ["gas", "meter"]);
  assert.deepEqual(parseProductDetails(product, fields.name).applications, ["Plant A, line 1", "Plant B"]);
});

test("browser and server never replace digits inside technical placeholders", async () => {
  for (const [path, name, end] of [
    ["script.js", "Editor", "async function translateEditorDraft"],
    ["functions/_lib/translate.js", "", "async function translateParts"],
  ]) {
    const source = await readFile(new URL("../" + path, import.meta.url), "utf8");
    const start = "function protect" + name + "TechnicalText";
    const functions = source.slice(source.indexOf(start), source.indexOf(end));
    const { protect, restore } = runInNewContext(functions +
      "\n({protect:protect" + name + "TechnicalText,restore:restore" + name + "TechnicalText})");
    const data = ["ESKA GAS ERG-H1 RS485 RS232 G16 DN50 PN16 DN65 LCD IP66 IEC 62056-21 10 11 12 13 14 15", "2G 3G 4G 5G + 10 kPa"];
    const { protectedParts, protectedValues } = protect(data, "ESKA GAS");
    assert.ok(protectedValues.length > 15);
    protectedParts.forEach((value,i) => assert.equal(restore(value,protectedValues),data[i]));
  }
});

test("legacy translation codes fall back only on affected values", async () => {
  const s = await readFile(new URL("../script.js", import.meta.url), "utf8");
  const localized = runInNewContext(s.slice(s.indexOf("function localizedProduct("), s.indexOf("let products =")) +
    "\nlocalizedProduct", { localizedEditorFields: ["summary","specs","tags"] });
  const result = localized({ sourceLanguage: "az", translations: {
    az: { specs: ["a","RS485"], summary: "base", tags: ["A"] },
    en: { specs: ["translated","ZXQPH11QXZ"], summary: "description", tags: ["ZXQPH14ZZAC"] },
  }}, "en");
  assert.equal(result.specs.join(" "), "translated RS485");
  assert.equal(result.summary, "description");
  assert.equal(result.tags[0], "A");
});

test("old meter rows retain decimal commas and never override a later edit", async () => {
  const script = await readFile(new URL("../data/catalogue-imports.js", import.meta.url), "utf8");
  const format = runInNewContext(script + "\nformatCatalogueImport");
  const product = { id: "qaz-saygac", updatedAt: "2026-09-22T07:14:29.204Z", sourceLanguage: "az" };
  const source = { specs: ["Sayğac tipi: Diafraqmalı qaz sayğacı", "Ölçü: G4", "Qmax: 6 m³/saat",
    "Qmin: 0", "040 m³/saat", "Ölçmə dəqiqliyi: Class 1.5", "V : 1", "2 dm³", "P max: 0", "5 bar",
    "İşləmə temperaturu: −25°C … +55°C", "Temperatur kompensasiyası: Daxili bimetal mexanizm vasitəsilə",
    "Pulse çıxışı: 0", "01 m³/pulse (LF)", "Standart: EN 1359:2017", "MID sertifikat nömrəsi: test"] };
  for (const lang of ["az","tr","en","ka","ru"]) {
    const view = {};
    format(product, source, view, lang);
    assert.equal(view.specs.length, 12);
    for (const fragment of ["0,040 m³/", "1,2 dm³", "0,5 bar", "0,01 m³/pulse", "EN 1359:2017"]) {
      assert.ok(view.specs.some(row => row.includes(fragment)));
    }
    const edited = { specs: ["custom"] };
    format({ ...product, updatedAt: "later" }, source, edited, lang);
    assert.deepEqual(edited.specs, ["custom"]);
    assert.equal(source.specs.length, 16);
  }
});

test("empty margin detection preserves distant components, alpha, fine lines and off-white detail", async () => {
  const source = await readFile(new URL("../equipment-media.js", import.meta.url), "utf8");
  const bounds = runInNewContext(source.slice(source.indexOf("function bounds("),source.indexOf("async function encode("))+";bounds");
  for (const background of [0,255]) {
    const data = new Uint8ClampedArray(100*100*4).fill(background);
    const ctx = { getImageData: () => ({ data }) };
    assert.equal(bounds(ctx,100,100),null);
    data.set([1,1,1,255], (20*100+80)*4);
    data.set([254,255,255,255], (50*100+7)*4);
    const area = bounds(ctx,100,100);
    assert.ok(area.x <= 7 && area.y <= 20 && area.x+area.w>80 && area.y+area.h>50);
  }
});

let passed = 0;
for (const { name, callback } of tests) {
  try {
    await callback();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error);
  }
}

if (passed !== tests.length) {
  throw new Error(`${tests.length - passed} of ${tests.length} tests failed.`);
}
console.log(`PASS ${passed} tests`);
