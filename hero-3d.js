const sequence = document.querySelector("#scroll-sequence");
const stage = document.querySelector(".hero-stage");
const canvas = document.querySelector("#product-canvas");
const poster = document.querySelector("#model-poster");
const timeline = document.querySelector("#review-timeline");
const scrollMode = document.querySelector("#scroll-mode");
const status = document.querySelector("#viewer-status");
const chapterButtons = [...document.querySelectorAll("[data-chapter]")];
const t = key => window.AzTexnoI18n?.t(key) || key;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const reviewOptions = new URLSearchParams(location.search);
const forceStatic = reviewOptions.get('motion') === 'static';

const chapters = [
  { key: "ESKA_ERG_H1", title: "ESKA ERG-H1", mode: "section", angle: -.44, pitch: .31 },
  { key: "PLUM_MACBAT_5", title: "PLUM MacBAT 5", mode: "lid", angle: .39, pitch: .17 },
  { key: "HONEYWELL_ELSTER_EK280", title: "ELSTER EK280", mode: "case", angle: .40, pitch: .21 },
  { key: "ESKA_EGV1025_REFERENCE", title: "ESKA EGV", mode: "exterior", angle: .34, pitch: .37 },
  { key: "BROEN_BALLOMAX_REFERENCE", title: "BROEN Ballomax · DN65", mode: "exterior", angle: -.57, pitch: .33 },
  { key: "NATEK_AG4TC_CATALOG_REFERENCE", title: "NATEK AG4TC", mode: "exterior", angle: .41, pitch: .24 }
];

const copy = {
  az: {
    outside: [
      "Dairəvi gövdə, qırmızı qapaq və ön tərəfdə qızılı rəngli birləşmə.",
      "Qara ön panel, ekran və altı düymə.",
      "Enli ekran, dairəvi optik port və dörd ox düyməsi.",
      "İki flanş arasında yumru gövdə və üstündə qara ESKA bloku.",
      "İki flanşlı gövdə və uzun qara dəstək.",
      "Üstdə iki birləşmə və qara-qırmızı barabanlı sayğac pəncərəsi."
    ],
    inside: ["Şərti kəsikdə yay və ştok görünür.", "Şərti daxili görünüşdə batareyalar və klemmlər görünür.", "Şərti görünüşdə qapaq sağda, elektron lövhə soldadır."],
    keys: "Görünüşü dəyişmək üçün ox düymələrindən, miqyas üçün + və −, ilkin görünüş üçün Home düyməsindən istifadə edin.",
    details: ["Qaz təzyiq tənzimləyicisi", "Həcm korrektorı", "Həcm korrektorı", "Avtomatik bağlama klapanı", "Kürəvi klapan · DN65", "Membranlı qaz sayğacı"],
    conceptual: "KONSEPTUAL DAXİLİ GÖRÜNÜŞ · İSTEHSALÇI CAD MODELİ DEYİL",
    exterior: "XARİCİ GÖRÜNÜŞ · VARİANT TƏSDİQLƏNMƏYİB",
    cad: "İSTEHSALÇININ STEP MODELİ · XARİCİ FORMA",
    scroll: "Sürüşdürmə rejimini aç", static: "HƏRƏKƏTSİZ BAXIŞ",
    description: "Quruluşuna baxmaq üçün məhsul seçin. Daxili görünüşlər konseptual təsvirlərdir.",
    evidence: "Texniki mənbələr və məhdudiyyətlər"
  },
  en: {
    outside: [
      "Round housing with a red cap and a gold-coloured front connection.",
      "Black faceplate with a display and six keys.",
      "Wide display, circular optical port and four arrow keys.",
      "Rounded body between two flanges with a black ESKA unit on top.",
      "Two flanged ends and a long black lever above the body.",
      "Two connections above a meter window with black and red wheels."
    ],
    inside: ["Conceptual cutaway showing the spring and stem.", "Conceptual interior showing batteries and terminals.", "Conceptual view with the cover to the right of the circuit board."],
    keys: "Use arrow keys to adjust the view, + and − to zoom, and Home to reset.",
    details: ["Gas pressure regulator", "Volume corrector", "Volume corrector", "Automatic shut-off valve", "Ball valve · DN65", "Diaphragm gas meter"],
    conceptual: "CONCEPTUAL INTERIOR · NOT MANUFACTURER CAD",
    exterior: "EXTERIOR STUDY · VARIANT UNCONFIRMED", cad: "MANUFACTURER STEP MODEL · EXTERIOR",
    scroll: "Enable scroll mode", static: "STATIC VIEW",
    description: "Select a product to inspect its design. Interior views are conceptual illustrations.",
    evidence: "Engineering sources and limitations"
  },
  tr: {
    outside: [
      "Yuvarlak gövde, kırmızı kapak ve önde altın renkli bağlantı.",
      "Siyah ön panelde ekran ve altı tuş.",
      "Geniş ekran, yuvarlak optik bağlantı noktası ve dört yön tuşu.",
      "İki flanş arasında yuvarlak gövde ve üstünde siyah ESKA ünitesi.",
      "İki flanşlı gövde ve üzerinde uzun siyah kol.",
      "Siyah ve kırmızı tamburlu sayaç penceresinin üzerinde iki bağlantı."
    ],
    inside: ["Temsili kesitte yay ve mil görülüyor.", "Temsili iç görünümde piller ve klemensler görülüyor.", "Temsili görünümde kapak devre kartının sağında."],
    keys: "Görünümü ayarlamak için ok tuşlarını, yakınlaştırıp uzaklaştırmak için + ve −, sıfırlamak için Home tuşunu kullanın.",
    details: ["Gaz basınç regülatörü", "Hacim düzeltici", "Hacim düzeltici", "Otomatik kapatma vanası", "Küresel vana · DN65", "Diyaframlı gaz sayacı"],
    conceptual: "KAVRAMSAL İÇ GÖRÜNÜM · ÜRETİCİ CAD MODELİ DEĞİL",
    exterior: "DIŞ GÖRÜNÜM · VARYANT DOĞRULANMADI", cad: "ÜRETİCİ STEP MODELİ · DIŞ GÖRÜNÜM",
    scroll: "Kaydırma modunu aç", static: "SABİT GÖRÜNÜM",
    description: "Tasarımını incelemek için bir ürün seçin. İç görünümler temsili çizimlerdir.",
    evidence: "Teknik kaynaklar ve sınırlamalar"
  },
  ru: {
    outside: [
      "Круглый корпус с красным колпачком и золотистым патрубком спереди.",
      "Чёрная передняя панель с экраном и шестью клавишами.",
      "Широкий экран, круглый оптический порт и четыре клавиши со стрелками.",
      "Округлый корпус между двумя фланцами, сверху чёрный блок ESKA.",
      "Два фланца и длинная чёрная рукоятка над корпусом.",
      "Два патрубка над окошком счётчика с чёрными и красными барабанами."
    ],
    inside: ["На схематическом разрезе видны пружина и шток.", "Внутри схематически показаны батареи и клеммы.", "На схеме крышка расположена справа от печатной платы."],
    keys: "Меняйте ракурс или положение стрелками, масштаб клавишами + и −. Home возвращает исходный вид.",
    details: ["Регулятор давления газа", "Корректор объёма", "Корректор объёма", "Автоматический запорный клапан", "Шаровой кран · DN65", "Мембранный счётчик газа"],
    conceptual: "КОНЦЕПТУАЛЬНЫЙ РАЗРЕЗ · НЕ CAD ПРОИЗВОДИТЕЛЯ",
    exterior: "ВНЕШНИЙ ВИД · ВАРИАНТ НЕ ПОДТВЕРЖДЁН", cad: "STEP-МОДЕЛЬ ПРОИЗВОДИТЕЛЯ · ВНЕШНИЙ ВИД",
    scroll: "Включить прокрутку", static: "СТАТИЧНЫЙ ВИД",
    description: "Выберите изделие, чтобы изучить его конструкцию. Внутреннее устройство показано схематично.",
    evidence: "Технические источники и ограничения"
  },
  ka: {
    outside: [
      "მრგვალი კორპუსი წითელი თავსახურით და წინ ოქროსფერი შეერთებით.",
      "შავი წინა პანელი ეკრანით და ექვსი ღილაკით.",
      "ფართო ეკრანი, მრგვალი ოპტიკური პორტი და ოთხი ისრიანი ღილაკი.",
      "მომრგვალებული კორპუსი ორ მილტუჩს შორის, ზემოთ შავი ESKA ბლოკით.",
      "ორი მილტუჩი და გრძელი შავი ბერკეტი კორპუსის ზემოთ.",
      "ორი შეერთება მრიცხველის ფანჯრის ზემოთ. ფანჯარაში შავი და წითელი დოლურებია."
    ],
    inside: ["სქემატურ ჭრილში ჩანს ზამბარა და ღერო.", "შიდა ხედზე სქემატურად ნაჩვენებია ელემენტები და კონტაქტები.", "სქემაზე თავსახური ელექტრონული დაფის მარჯვნივაა."],
    keys: "ხედის შესაცვლელად გამოიყენეთ ისრები, მასშტაბისთვის + და −, საწყის ხედზე დასაბრუნებლად Home.",
    details: ["გაზის წნევის რეგულატორი", "მოცულობის კორექტორი", "მოცულობის კორექტორი", "ავტომატური ჩამკეტი სარქველი", "ბურთულიანი სარქველი · DN65", "მემბრანული გაზის მრიცხველი"],
    conceptual: "კონცეპტუალური შიდა ხედი · არაა მწარმოებლის CAD",
    exterior: "გარე ხედი · ვარიანტი დაუდასტურებელია", cad: "მწარმოებლის STEP მოდელი · გარე ფორმა",
    scroll: "გადახვევის ჩართვა", static: "სტატიკური ხედი",
    description: "კონსტრუქციის სანახავად აირჩიეთ პროდუქტი. შიდა ხედები სქემატური ილუსტრაციებია.",
    evidence: "ტექნიკური წყაროები და შეზღუდვები"
  }
};
const languageCopy = () => copy[window.AzTexnoI18n?.language || document.documentElement.lang] || copy.az;

const $ = (selector) => document.querySelector(selector);
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

let THREE, renderer, scene, camera, studio, lastPose;
const view = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 };
let loaded = false;
let scheduled = false;
let raf = 0;
let progress = 0;
let lastTriangles = 0;
const frameTimes = [];
const groups = [];
const hooks = new Map();
const baseTransforms = new WeakMap();

let scrolling = false;
let staticView = false;
let webglUnavailable = reviewOptions.get("webgl") === "off" || forceStatic;
let started = false;
let nearGallery = false;
let moving = false;
let drag;
let settleTimer;
let activeChapter = -1;

function progressRange() {
  const offset = parseFloat(getComputedStyle(stage).top);
  return {
    start: sequence.getBoundingClientRect().top + window.scrollY - offset,
    travel: Math.max(1, sequence.offsetHeight - stage.offsetHeight)
  };
}

function getProgress() {
  if (!scrolling) return progress;
  const { start, travel } = progressRange();
  return clamp((window.scrollY - start) / travel);
}

function saveBase(object) {
  if (!object) return null;
  if (baseTransforms.has(object)) return baseTransforms.get(object);
  baseTransforms.set(object, {
    position: object.position.clone(),
    rotation: object.rotation.clone(),
    scale: object.scale.clone()
  });
  return baseTransforms.get(object);
}

function setTransform(object, { position, rotation, scale } = {}) {
  if (!object) return;
  const base = saveBase(object);
  if (position) object.position.set(base.position.x + position[0], base.position.y + position[1], base.position.z + position[2]);
  else object.position.copy(base.position);
  if (rotation) object.rotation.set(base.rotation.x + rotation[0], base.rotation.y + rotation[1], base.rotation.z + rotation[2]);
  else object.rotation.copy(base.rotation);
  if (scale) object.scale.set(base.scale.x * scale[0], base.scale.y * scale[1], base.scale.z * scale[2]);
  else object.scale.copy(base.scale);
}

function cacheHooks(root) {
  // The glTF loader normalizes spaces in node names. Use the original names
  // from the file so the conceptual internals only appear during the cutaway.
  const parts = new Map(), sectionInternals = [];
  root.traverse(object => {
    const name = object.userData.name || object.name;
    parts.set(name, object);
    if (name.startsWith("ERG_SECTION ")) sectionInternals.push(object);
  });
  hooks.set(root.userData.chapterIndex, {
    sectionAssembly: parts.get("ERG_SECTION_FRONT_ASSEMBLY"),
    macbatHinge: parts.get("MACBAT_HINGE"),
    ekCover: parts.get("EK280_COVER"),
    ekFasteners: Array.from({ length: 4 }, (_, i) => parts.get("EK280 cover fastener " + (i + 1))),
    sectionInternals
  });
}

function setLabel(index) {
  const chapter = chapters[index];
  if (!chapter) return;
  const localized = languageCopy();
  $("#caption-index").innerHTML = `${String(index + 1).padStart(2, "0")} <span>/ 06</span>`;
  $("#caption-title").textContent = chapter.title;
  $("#caption-detail").textContent = localized.details[index];
  $("#caption-status").textContent = chapter.mode === "exterior" ? (index === 4 ? localized.cad : localized.exterior) : localized.conceptual;
  chapterButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  timeline.setAttribute("aria-valuetext", chapter.title);
  if (index !== activeChapter) centerView();
  activeChapter = index;
  syncInterior();
  if (nearGallery && (!loaded || staticView)) {
    const variant = showingInterior() ? "interior" : "chapter";
    poster.src = "assets/3d/" + variant + "-" + (index + 1) + ".webp?v=2";
  }
  updateControls();
}

function localizeControls() {
  $("#model-disclosure").textContent = scrolling ? t("Exit scroll mode") : languageCopy().scroll;
  scrollMode.setAttribute("aria-pressed", String(scrolling));
  status.textContent = staticView ? languageCopy().static : loaded ? "" : t("Loading 3D models");
}

function localizePanel() {
  const localized = languageCopy();
  $("#film-heading").textContent = t("Our Tools");
  $("#film-description").textContent = localized.description;
  $("#evidence-link").textContent = localized.evidence;
  $("#model-keys").textContent = localized.keys;
  setLabel(Math.min(chapters.length - 1, Math.floor(progress * chapters.length)));
  localizeControls();
}

// Fit against surface vertices, not a cube around the asset. This keeps round
// castings and long handles large without clipping them on a narrow phone.
function sampleSurfaces(root) {
  const samples = [];
  root.traverse(mesh => {
    if (!mesh.isMesh) return;
    const positions = mesh.geometry.attributes.position;
    const points = [];
    const step = Math.max(1, Math.floor(positions.count / 180));
    for (let i = 0; i < positions.count; i += step) {
      points.push(new THREE.Vector3().fromBufferAttribute(positions, i));
    }
    samples.push({ mesh, points });
  });
  return samples;
}

function frameModel(index, open, azimuth, elevation) {
  const holder = groups[index];
  const pose = index + "/" + open;
  if (pose !== lastPose) {
    holder.updateMatrixWorld(true);
    lastPose = pose;
  }
  const front = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
  const right = new THREE.Vector3().crossVectors(camera.up, front).normalize();
  const up = new THREE.Vector3().crossVectors(front, right);
  const tanY = Math.tan(camera.fov * Math.PI / 360);
  const tanX = tanY * camera.aspect;
  const point = new THREE.Vector3();
  const padding = index === 4 ? 0.88 : 0.835;
  let left = Infinity, bottom = Infinity, back = Infinity;
  let top = -Infinity, edge = -Infinity, near = -Infinity;
  let floor = Infinity;
  for (const { mesh, points } of holder.userData.samples) {
    if (!mesh.visible) continue;
    for (const v of points) {
      point.copy(v).applyMatrix4(mesh.matrixWorld);
      const x = point.dot(right), y = point.dot(up), z = point.dot(front);
      floor = Math.min(floor, point.y);
      left = Math.min(left, x - z * tanX * padding);
      edge = Math.max(edge, x + z * tanX * padding);
      bottom = Math.min(bottom, y - z * tanY * padding);
      top = Math.max(top, y + z * tanY * padding);
      back = Math.min(back, z);
      near = Math.max(near, z);
    }
  }
  const distance = Math.max((edge-left)/tanX, (top-bottom)/tanY) / (2 * padding);
  const center = right.multiplyScalar((edge + left) * 0.5).addScaledVector(up, (top + bottom) * 0.5);
  camera.position.copy(center).addScaledVector(front, distance);
  camera.near = Math.max(0.1, distance - near - 0.5);
  camera.far = distance - back + 0.5;
  camera.lookAt(center);
  camera.zoom = view.zoom;
  camera.updateProjectionMatrix();
  // Pan in image space to let a close-up reach the edges of a model.
  camera.projectionMatrix.elements[8] = -view.x;
  camera.projectionMatrix.elements[9] = -view.y;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return studio.render(scene, camera, floor, pose);
}

function animateChapter(index, local) {
  const h = hooks.get(index);
  const open = index < 3 ? smooth(.32, .54, local) * (1 - smooth(.78, .94, local)) : 0;
  if (index === 0) {
    h.sectionInternals.forEach(object => { object.visible = open > .035; });
    setTransform(h.sectionAssembly, { position: [.96 * open, 0, .28 * open] });
  } else if (index === 1) {
    setTransform(h.macbatHinge, { rotation: [0, -2.70 * open, 0] });
  } else if (index === 2) {
    h.ekFasteners.forEach((object, i) => setTransform(object, {
      position: [0, 0, (.045 + (i % 2) * .012) * open],
      rotation: [0, Math.PI * 2.15 * open, 0]
    }));
    setTransform(h.ekCover, { position: [1.95 * open, 0, .34 * open], rotation: [0, -.20 * open, 0] });
  }
  const angle = chapters[index].angle + Math.sin(local * Math.PI * 2) * (index < 3 ? 0.16 : 0.41);
  const yaw = angle * (1 - open * 0.81) + view.yaw;
  const pitch = clamp(chapters[index].pitch - open * 0.11 + view.pitch, 0.05, 1.12);
  return frameModel(index, open, yaw, pitch);
}

function updateScene() {
  scheduled = false;
  if (!renderer || !loaded || document.hidden || staticView) return;
  progress = getProgress();
  try {
    renderAt(progress);
  } catch (error) {
    usePosters();
    console.warn("Using stills because WebGL rendering failed.", error);
  }
}

function renderAt(value) {
  progress = clamp(value);
  const q = progress * chapters.length;
  let active = Math.min(chapters.length - 1, Math.floor(q + 0.00001));
  let local = clamp(q - active);

  // At the exact end of the sequence hold the last complete exterior.
  if (progress >= 0.99999) { active = chapters.length - 1; local = 1; }
  if (active !== activeChapter) setLabel(active);
  groups.forEach((group, i) => { group.visible = i === active; });
  timeline.value = String(progress);
  timeline.style.setProperty("--progress", progress * 100 + "%");
  syncInterior();
  const start = performance.now();
  lastTriangles = animateChapter(active, local);
  frameTimes.push(performance.now()-start);
  if (frameTimes.length > 180) frameTimes.shift();
  stage.dataset.chapter = String(active + 1);
  stage.dataset.localProgress = local.toFixed(4);
  stage.dataset.progress = progress.toFixed(6);
  stage.dataset.triangles = String(lastTriangles);
  stage.dataset.renderMs = (frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length).toFixed(2);
  stage.dataset.pose = JSON.stringify(groups[active].children[0].children.filter(o=>o.name.includes('COVER')||o.name.includes('HINGE')||o.name.includes('FRONT_ASSEMBLY')).map(o=>({n:o.name,p:o.position.toArray(),r:o.rotation.toArray()})));
}

function invalidate() {
  if (scheduled) return;
  scheduled = true;
  raf = requestAnimationFrame(updateScene);
}

// Avoid reallocating the full-size buffers between slow finger movements.
function settleMovement() {
  clearTimeout(settleTimer);
  if (!moving || drag?.touch) return;
  settleTimer = setTimeout(() => {
    moving = false;
    resize();
  }, 160);
}

function previewMovement() {
  if (!loaded || staticView) return;
  if (!moving) {
    moving = true;
    resize();
  }
  settleMovement();
  invalidate();
}

function resize() {
  if (!renderer || !camera) return;
  if (canvas.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const limit = Math.sqrt((moving ? 215000 : 1400000) / (width * height));
  const ratio = moving && drag?.touch ? 1 : clamp(window.devicePixelRatio || 1, 1.25, 2);
  renderer.setDrawingBufferSize(width, height, Math.min(ratio, limit));
  camera.aspect = width / height;
  invalidate();
}

async function boot() {
  try {
    // This viewer draws on demand. WebKit can otherwise display the previous
    // product until the next interaction, even after the caption has changed.
    const context = canvas.getContext("webgl2", {
      alpha: true, antialias: false, preserveDrawingBuffer: true
    });
    if (!context) return usePosters();
    const [library, { GLTFLoader }, { createStudio }] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("./product-studio.js?v=20261216-autoplay2")
    ]);
    THREE = library;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.debug.onShaderError = () => { throw new Error("Unsupported rendering shader."); };
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    studio = createStudio(renderer, scene);
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync("assets/3d/aztexnoqaz-six-product-studies.glb?v=1");
    for (let index = 0; index < chapters.length; index++) {
      const source = gltf.scene.getObjectByName(chapters[index].key);
      if (!source) throw new Error(`Missing 3D scene: ${chapters[index].key}`);
      const holder = new THREE.Group();
      holder.name = `Chapter ${index + 1} · ${chapters[index].key}`;
      holder.userData.chapterIndex = index;
      scene.add(holder);
      source.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(source);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const maxDimension = Math.max(size.x, size.y, size.z);
      const fit = 2.95 / maxDimension;
      source.scale.setScalar(fit);
      source.position.copy(center).multiplyScalar(-fit);
      holder.add(source);
      holder.visible = false;
      studio.style(source);
      holder.userData.samples = sampleSurfaces(source);
      groups.push(holder);
      cacheHooks(holder);
    }
    groups[0].visible = true;
    canvas.classList.add("is-ready");
    loaded = true;
    new ResizeObserver(resize).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) invalidate(); });
    updateMode();
    const preset = Number(reviewOptions.get("frame"));
    if (reviewOptions.has("frame") && Number.isFinite(preset)) goToProgress(preset, true);

    window.aztexnoqazPreview = {
      products: chapters.map(({ key, title, mode }) => ({ key, title, mode })),
      get triangles() { return lastTriangles; },
      get dpr() { return renderer.getPixelRatio(); },
      get progress() { return progress; },
      get loaded() { return loaded; },
      setProgress(value) { goToProgress(value, true); },
      dispose() { clearTimeout(settleTimer); cancelAnimationFrame(raf); studio.dispose(); renderer.dispose(); }
    };
    window.dispatchEvent(new CustomEvent("aztexnoqaz-preview-ready"));
  } catch (error) {
    usePosters();
    console.warn("Using the static catalogue views.", error);
  }
}

function usePosters() {
  webglUnavailable = true;
  updateMode();
}

function updateMode() {
  staticView = webglUnavailable || reducedMotion.matches;
  if (staticView && scrolling) toggleScroll(false);
  const interactive = loaded && !staticView;
  centerView();
  canvas.hidden = !interactive;
  shell.tabIndex = staticView ? 0 : -1;
  if (staticView) {
    shell.setAttribute("role", "img");
    shell.setAttribute("aria-labelledby", "caption-title caption-detail");
    shell.setAttribute("aria-describedby", "model-description model-keys");
  } else {
    shell.removeAttribute("role");
    shell.removeAttribute("aria-labelledby");
    shell.removeAttribute("aria-describedby");
  }
  shell.classList.toggle("is-static", staticView);
  viewer.classList.toggle("awaiting-model", !interactive && !staticView);
  poster.hidden = interactive;
  $(".viewer-controls").hidden = !interactive;
  localizePanel();
  if (interactive) resize();
  else if (nearGallery && !staticView) startViewer();
}

function startViewer() {
  if (!nearGallery) {
    nearGallery = true;
    observer.disconnect();
    for (const thumb of stage.querySelectorAll("[data-thumb]")) thumb.src = thumb.dataset.thumb;
    setLabel(activeChapter);
  }
  if (started || staticView) return;
  started = true;
  boot();
}

// Catalogue-only visits need neither Three.js nor the large model.
const observer = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) startViewer();
}, { rootMargin: "160px" });

function goToProgress(value, reveal = false) {
  progress = clamp(value);
  if (scrolling) {
    const { start, travel } = progressRange();
    window.scrollTo({ top: start + progress * travel, behavior: "instant" });
  } else if (reveal) {
    stage.scrollIntoView({ block: "center", behavior: "instant" });
  }
  if (!loaded || staticView) setLabel(Math.min(chapters.length - 1, Math.floor(progress * chapters.length)));
  else invalidate();
}

function toggleScroll(enabled) {
  scrolling = enabled;
  sequence.classList.toggle("scrolling", enabled);
  if (enabled) window.addEventListener("scroll", previewMovement, { passive: true });
  else window.removeEventListener("scroll", previewMovement);
  localizeControls();
  goToProgress(progress, true);
}

const viewer = $(".viewer");
const shell = $(".model-shell");
const dialog = $("#tool-dialog");
const expand = $("#model-expand");
const close = $("#model-close");
const detail = $("#model-detail");
const toolBar = $(".model-toolbar");
const angleStatus = $("#angle-status");
const interior = $("#model-interior");
const description = $("#model-description");

function showingInterior() {
  const local = progress * chapters.length - activeChapter;
  return activeChapter < 3 && local >= .43 && local < .86;
}

function syncInterior() {
  interior.hidden = activeChapter >= 3 || (!loaded && !staticView);
  const inside = showingInterior();
  const text = (inside ? languageCopy().inside : languageCopy().outside)[activeChapter];
  if (description.textContent !== text) description.textContent = text;
  const pressed = String(inside);
  if (interior.getAttribute("aria-pressed") !== pressed) interior.setAttribute("aria-pressed", pressed);
}

function centerView() {
  Object.assign(view, { zoom: 1, yaw: 0, pitch: 0, x: 0, y: 0 });
  detail.setAttribute("aria-pressed", "false");
}

function updateControls() {
  toolBar.hidden = !loaded && !staticView;
  $("#model-hint").hidden = staticView;
  $("#model-hint span").textContent = t(view.zoom > 1 ? "Drag to move" : "Drag to rotate");
  $('[data-action="zoom-out"]').disabled = view.zoom <= 1;
  $('[data-action="zoom-in"]').disabled = view.zoom >= 3;
  $('[data-action="left"]').hidden = $('[data-action="right"]').hidden = staticView;
  poster.style.transform = "translate(" + view.x * 50 + "%," + -view.y * 50 + "%) scale(" + view.zoom + ")";
  shell.classList.toggle("magnified", view.zoom > 1);
}

function adjustView(action, dx = 0, dy = 0, touch = false) {
  const priorZoom = view.zoom;
  const zoomed = priorZoom > 1;
  if (action === "detail") {
    const restore = detail.getAttribute("aria-pressed") === "true";
    centerView();
    if (!restore) {
      // Frame the actual connection, fascia, actuator, flange or register.
      const exteriorTargets = [
        [2, -.16, .69], [1.65, 0, -.22], [1.65, .12, -.26],
        [1.90, -.1, -.62], [2, .57, .51], [2, .05, -.39]
      ];
      const interiorTargets = [[1.75, .40, -.42], [1.8, -.61, 0], [1.8, .61, 0]];
      const [zoom, x, y] = (showingInterior() ? interiorTargets : exteriorTargets)[activeChapter];
      Object.assign(view, { zoom, x, y });
      detail.setAttribute("aria-pressed", "true");
    }
  } else {
    if (detail.getAttribute("aria-pressed") === "true") detail.setAttribute("aria-pressed", "false");
    if (action === "reset") centerView();
    if (action === "zoom-in") view.zoom = Math.min(3, priorZoom + .5);
    if (action === "zoom-out") view.zoom = Math.max(1, priorZoom - .5);
    if (action === "left") view.yaw += Math.PI / 8;
    if (action === "right") view.yaw -= Math.PI / 8;
    if (action === "drag" && (zoomed || staticView)) {
      view.x += dx;
      view.y -= dy;
    } else if (action === "drag") {
      // On touch, a quarter of the canvas width turns the model 90 degrees.
      // Give the more limited vertical tilt a gentler response.
      view.yaw -= dx * (touch ? Math.PI : 2.4);
      view.pitch = clamp(view.pitch + dy * (touch ? 1 : 1.4), -.22, .90);
    }
    const limit = view.zoom - 1;
    view.x = clamp(view.x, -limit, limit);
    view.y = clamp(view.y, -limit, limit);
  }
  // The WebGL view moves on the next animation frame. Only the still image
  // needs a DOM transform during a drag.
  if (action !== "drag" || staticView) updateControls();
  if (action !== "drag") {
    const degrees = (Math.round(view.yaw * 180 / Math.PI) % 360 + 360) % 360;
    angleStatus.textContent = Math.round(view.zoom * 100) + "% · " + degrees + "°";
  }
  invalidate();
}

function bindModelDrag() {
  function releaseDrag() {
    const touch = drag?.touch;
    drag = null;
    if (touch) settleMovement();
  }
  shell.addEventListener("pointerdown", event => {
    const touch = event.pointerType === "touch";
    // Let the browser take over a two-finger pinch without moving the model.
    if (touch && !event.isPrimary && drag?.touch) releaseDrag();
    if (!event.isPrimary || event.button !== 0 || (!loaded && !staticView)) return;
    if (staticView && view.zoom === 1) return;
    drag = {
      id: event.pointerId, touch, x: event.clientX, y: event.clientY,
      width: shell.clientWidth, height: shell.clientHeight
    };
    // Touch already captures the original target. Transferring that capture
    // to its parent can interrupt a Safari gesture.
    if (!touch) shell.setPointerCapture(event.pointerId);
  });
  function endDrag(event) {
    if (event.pointerId === drag?.id) releaseDrag();
  }
  shell.addEventListener("pointerup", endDrag);
  shell.addEventListener("pointercancel", endDrag);
  shell.addEventListener("lostpointercapture", endDrag);
  window.addEventListener("blur", releaseDrag);
  shell.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const dx = (event.clientX - drag.x) / drag.width;
    const dy = (event.clientY - drag.y) / drag.height;
    if (!dx && !dy) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    previewMovement();
    adjustView("drag", 2 * dx, 2 * dy, drag.touch);
  });
}

function bindInspection() {
  bindModelDrag();
  for (const button of toolBar.querySelectorAll("[data-action]")) {
    button.addEventListener("click", () => adjustView(button.dataset.action));
  }
  detail.addEventListener("click", () => adjustView("detail"));
  interior.addEventListener("click", () => {
    centerView();
    updateControls();
    goToProgress((activeChapter + (showingInterior() ? .012 : .61)) / chapters.length);
  });
  shell.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const keys = {
      ArrowLeft: ["drag", -.14, 0], ArrowRight: ["drag", .14, 0],
      ArrowUp: ["drag", 0, -.12], ArrowDown: ["drag", 0, .12],
      Home: ["reset"], "+": ["zoom-in"], "=": ["zoom-in"], "-": ["zoom-out"]
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    adjustView(...keys[event.key]);
  });

  // Move the existing renderer into a native modal to retain its pose and
  // keyboard focus handling without allocating a second WebGL context.
  expand.addEventListener("click", () => {
    if (scrolling) toggleScroll(false);
    stage.style.minHeight = stage.offsetHeight + "px";
    expand.hidden = true;
    close.hidden = false;
    scrollMode.hidden = true;
    dialog.append(viewer);
    dialog.showModal();
    close.focus({ preventScroll: true });
    resize();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    dialog.before(viewer);
    stage.style.minHeight = "";
    expand.hidden = false;
    close.hidden = true;
    scrollMode.hidden = false;
    resize();
    expand.focus({ preventScroll: true });
  });
}

function initializeViewer() {
  bindInspection();
  window.addEventListener("aztexnogaz:languagechange", localizePanel);
  chapterButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      centerView();
      updateControls();
      goToProgress((index + (scrolling ? .012 : 0)) / chapters.length);
    });
  });
  timeline.addEventListener("input", () => {
    previewMovement();
    goToProgress(Number(timeline.value));
  });
  scrollMode.addEventListener("click", () => toggleScroll(!scrolling));
  canvas.addEventListener("webglcontextlost", usePosters);
  reducedMotion.addEventListener("change", updateMode);
  const preset = Number(reviewOptions.get("frame"));
  if (reviewOptions.has("frame") && Number.isFinite(preset)) progress = clamp(preset);
  updateMode();
  if (reviewOptions.has("frame")) startViewer();
  else observer.observe(stage);
}

initializeViewer();
