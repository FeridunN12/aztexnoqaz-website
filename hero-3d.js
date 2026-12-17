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
  { file: "erg-h1", key: "ESKA_ERG_H1", title: "ESKA ERG-H1", mode: "section", angle: .47, pitch: .21 },
  { file: "macbat-5", key: "PLUM_MACBAT_5", title: "PLUM MacBAT 5", mode: "lid", angle: -.33, pitch: .13 },
  { file: "ek280", key: "HONEYWELL_ELSTER_EK280", title: "Elster EK280", mode: "case", angle: .31, pitch: .14 },
  { file: "egv", key: "ESKA_EGV", title: "ESKA EGV", mode: "lift", angle: -.63, pitch: .23 },
  { file: "ballomax-dn65", key: "BROEN_BALLOMAX_REFERENCE", title: "BROEN Ballomax · DN65", mode: "cutaway", angle: -.47, pitch: .23 },
  { file: "ag4tc", key: "NATEK_AG4TC_CATALOG_REFERENCE", title: "NATEK AG4TC", mode: "section", angle: .26, pitch: .18 }
];

const copy = {
  az: {
    outside: [
      "Yuxarıda dairəvi qapaq, öndə və altda latun birləşmələr.",
      "Qara ön panel, ekran və altı düymə.",
      "Enli ekran, dairəvi optik port və dörd ox düyməsi.",
      "Yivli birləşmələri və üstündə qara elektromaqnit sarğısı olan klapan.",
      "İki flanşlı gövdə və uzun qara dəstək.",
      "Yuxarıda iki latun birləşmə, ön tərəfdə qara və qırmızı barabanlı sayğac pəncərəsi."
    ],
    inside: ["Şərti kəsikdə yay və ştok görünür.", "Şərti daxili görünüşdə batareyalar və klemmlər görünür.", "Şərti görünüşdə qapaq sağda, elektron lövhə soldadır.", "Elektromaqnit və yaylı ştokun şərti görünüşü.","Kürə və oturacaqların şərti kəsiyi.","Membranlar və ötürmə mexanizminin şərti görünüşü."],
    keys: "Görünüşü dəyişmək üçün ox düymələrindən, miqyas üçün + və −, ilkin görünüş üçün Home düyməsindən istifadə edin.",
    details: ["Qaz təzyiq tənzimləyicisi", "Həcm korrektoru", "Həcm korrektoru", "Avtomatik bağlama klapanı", "Kürəvi klapan · DN65", "Membranlı qaz sayğacı"],
    conceptual: "ŞƏRTİ DAXİLİ GÖRÜNÜŞ",
    exterior: "XARİCİ GÖRÜNÜŞ",
    variant: "NÜMUNƏ · EGV 1032",
    cad: "STEP MODELİ ƏSASINDA",
    scroll: "Sürüşdürmə rejimini aç", static: "HƏRƏKƏTSİZ BAXIŞ",
    description: "AzTexnoQaz-ın təklif etdiyi qaz sayğacları, həcm korrektorları, təzyiq tənzimləyiciləri və klapanlar arasından seçilmiş modellərlə tanış olun.",
    evidence: "Texniki mənbələr və məhdudiyyətlər"
  },
  en: {
    outside: [
      "Bolted upper housing with brass connections at the front and base.",
      "Black faceplate with a display and six keys.",
      "Wide display, circular optical port and four arrow keys.",
      "Threaded valve body with a black solenoid coil and side connector.",
      "Two flanged ends and a long black lever above the body.",
      "Two brass connections above an offset register with black and red wheels."
    ],
    inside: ["Conceptual cutaway showing the spring and stem.", "Conceptual interior showing batteries and terminals.", "Conceptual view with the cover to the right of the circuit board.", "Conceptual view of the coil and spring-loaded stem.","Conceptual section showing the ball and seats inside the welded body.","Conceptual separation at the casing seam showing the diaphragms and linkage."],
    keys: "Use arrow keys to adjust the view, + and − to zoom, and Home to reset.",
    details: ["Gas pressure regulator", "Volume corrector", "Volume corrector", "Automatic shut-off valve", "Ball valve · DN65", "Diaphragm gas meter"],
    conceptual: "CONCEPTUAL INTERIOR",
    exterior: "EXTERIOR VIEW",
    variant: "EXAMPLE SHOWN · EGV 1032",
    cad: "BASED ON MANUFACTURER CAD",
    scroll: "Enable scroll mode", static: "STATIC VIEW",
    description: "Explore a selection of gas meters, volume correctors, regulators and valves supplied by AzTexnoQaz.",
    evidence: "Engineering sources and limitations"
  },
  tr: {
    outside: [
      "Cıvatalı üst gövde, önde ve altta pirinç bağlantılar.",
      "Siyah ön panelde ekran ve altı tuş.",
      "Geniş ekran, yuvarlak optik bağlantı noktası ve dört yön tuşu.",
      "Dişli bağlantılı vana gövdesi, üstte siyah bobin ve yanda elektrik bağlantısı.",
      "İki flanşlı gövde ve üzerinde uzun siyah kol.",
      "Üstte iki pirinç bağlantı, önde siyah ve kırmızı tamburlu sayaç penceresi."
    ],
    inside: ["Temsili kesitte yay ve mil görülüyor.", "Temsili iç görünümde piller ve klemensler görülüyor.", "Temsili görünümde kapak devre kartının sağında.", "Bobin ve yaylı milin temsili görünümü.","Kaynaklı gövdenin kesitinde küre ve yataklar.","Diyaframlar ve bağlantı mekanizmasının temsili görünümü."],
    keys: "Görünümü ayarlamak için ok tuşlarını, yakınlaştırıp uzaklaştırmak için + ve −, sıfırlamak için Home tuşunu kullanın.",
    details: ["Gaz basınç regülatörü", "Hacim düzeltici", "Hacim düzeltici", "Otomatik kapatma vanası", "Küresel vana · DN65", "Diyaframlı gaz sayacı"],
    conceptual: "TEMSİLİ İÇ GÖRÜNÜM",
    exterior: "DIŞ GÖRÜNÜM",
    variant: "ÖRNEK MODEL · EGV 1032",
    cad: "ÜRETİCİ CAD MODELİNE DAYALI",
    scroll: "Kaydırma modunu aç", static: "SABİT GÖRÜNÜM",
    description: "AzTexnoQaz’ın tedarik ettiği gaz sayaçları, hacim düzelticiler, basınç regülatörleri ve vanalardan seçilen modelleri inceleyin.",
    evidence: "Teknik kaynaklar ve sınırlamalar"
  },
  ru: {
    outside: [
      "Крышка на болтах и латунные патрубки спереди и снизу.",
      "Чёрная передняя панель с экраном и шестью клавишами.",
      "Широкий экран, круглый оптический порт и четыре клавиши со стрелками.",
      "Корпус с резьбовыми патрубками, чёрная катушка и боковой разъём.",
      "Два фланца и длинная чёрная рукоятка над корпусом.",
      "Два латунных патрубка над смещённым влево окошком счётчика с чёрными и красными барабанами."
    ],
    inside: ["На схематическом разрезе видны пружина и шток.", "Внутри схематически показаны батареи и клеммы.", "На схеме крышка расположена справа от печатной платы.", "Схематический вид катушки и штока с пружиной.","Разрез сварного корпуса с шаром и седлами.","Схема мембран и передаточного механизма."],
    keys: "Меняйте ракурс или положение стрелками, масштаб клавишами + и −. Home возвращает исходный вид.",
    details: ["Регулятор давления газа", "Корректор объёма", "Корректор объёма", "Автоматический запорный клапан", "Шаровой кран · DN65", "Мембранный счётчик газа"],
    conceptual: "СХЕМАТИЧНЫЙ РАЗРЕЗ",
    exterior: "ВНЕШНИЙ ВИД",
    variant: "ПРИМЕР МОДЕЛИ · EGV 1032",
    cad: "ПО CAD-МОДЕЛИ ПРОИЗВОДИТЕЛЯ",
    scroll: "Включить прокрутку", static: "СТАТИЧНЫЙ ВИД",
    description: "Познакомьтесь с несколькими моделями газовых счётчиков, корректоров объёма, регуляторов давления и клапанов из ассортимента AzTexnoQaz.",
    evidence: "Технические источники и ограничения"
  },
  ka: {
    outside: [
      "ჭანჭიკებით დამაგრებული ზედა ხუფი და სპილენძის შენადნობის შემაერთებლები წინ და ქვემოთ.",
      "შავი წინა პანელი ეკრანით და ექვსი ღილაკით.",
      "ფართო ეკრანი, მრგვალი ოპტიკური პორტი და ოთხი ისრიანი ღილაკი.",
      "ხრახნიანი სარქვლის კორპუსი შავი ელექტრომაგნიტური კოჭითა და გვერდითი კონექტორით.",
      "ორი მილტუჩი და გრძელი შავი ბერკეტი კორპუსის ზემოთ.",
      "ზემოთ ორი ხრახნიანი შემაერთებელია, წინა მხარეს კი მარცხნივ გადაწეული სარკმელი შავი და წითელი დოლურებით."
    ],
    inside: ["სქემატურ ჭრილში ჩანს ზამბარა და ღერო.", "შიდა ხედზე სქემატურად ნაჩვენებია ელემენტები და კონტაქტები.", "სქემაზე თავსახური ელექტრონული დაფის მარჯვნივაა.", "კოჭისა და ზამბარიანი ღეროს სქემატური ხედი.","შედუღებული კორპუსის ჭრილში ჩანს ბურთულა და ბუდეები.","დიაფრაგმებისა და გადამცემი მექანიზმის სქემატური ხედი."],
    keys: "ხედის შესაცვლელად გამოიყენეთ ისრები, მასშტაბისთვის + და −, საწყის ხედზე დასაბრუნებლად Home.",
    details: ["გაზის წნევის რეგულატორი", "მოცულობის კორექტორი", "მოცულობის კორექტორი", "ავტომატური ჩამკეტი სარქველი", "ბურთულიანი სარქველი · DN65", "მემბრანული გაზის მრიცხველი"],
    conceptual: "სქემატური შიდა ხედი",
    exterior: "გარე ხედი",
    variant: "ნიმუში · EGV 1032",
    cad: "მწარმოებლის CAD მოდელის მიხედვით",
    scroll: "გადახვევის ჩართვა", static: "სტატიკური ხედი",
    description: "დაათვალიერეთ AzTexnoQaz-ის ასორტიმენტიდან შერჩეული გაზის მრიცხველები, მოცულობის კორექტორები, წნევის რეგულატორები და სარქველები.",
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

let THREE, assemblies, renderer, scene, camera, studio, loader, lastPose;
const view = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 };
let loaded = false;
let scheduled = false;
let raf = 0;
let progress = 0;
let lastTriangles = 0;
const frameTimes = [];
// The exterior stays mounted. Internal parts attach once, on first inspection.
const groups = new Map();
const pending = new Set();
const failed = new Set();
let lastFrame = 0;
let returnFraming;
let needsResize = false;

let scrolling = false;
let staticView = false;
let webglUnavailable = reviewOptions.get("webgl") === "off" || forceStatic;
let started = false;
let firstFrame = true;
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

function setLabel(index) {
  const chapter = chapters[index];
  if (!chapter) return;
  const localized = languageCopy();
  $("#caption-index").innerHTML = `${String(index + 1).padStart(2, "0")} <span>/ 06</span>`;
  $("#caption-title").textContent = chapter.title;
  $("#caption-detail").textContent = localized.details[index];
  chapterButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  timeline.setAttribute("aria-valuetext", chapter.title);
  if (index !== activeChapter) {
    centerView();
    const previous = groups.get(chapters[activeChapter]?.file)?.userData.rig;
    if (previous) { previous.fraction = 0; previous.setOpen?.(0); }
    lastFrame = 0;
  }
  activeChapter = index;
  syncInterior();
  if (nearGallery && (!loaded || staticView)) showStill();
  else updateControls();
}

function localizeControls() {
  $("#model-disclosure").textContent = scrolling ? t("Exit scroll mode") : languageCopy().scroll;
  scrollMode.setAttribute("aria-pressed", String(scrolling));
  const file = modelFile();
  status.textContent = staticView || failed.has(file) ? languageCopy().static
    : groups.has(file) ? "" : t("Loading 3D models");
}

function localizePanel() {
  const localized = languageCopy();
  $("#film-heading").textContent = t("Featured equipment");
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
    // A partition shares attributes with adjacent solids. Only its indexed
    // vertices participate in framing when the lid swings away.
    const indices = [...new Set(mesh.geometry.index.array)];
    const step = Math.max(1, Math.floor(indices.length / 1500));
    for (let i = 0; i < indices.length; i += step) {
      points.push(new THREE.Vector3().fromBufferAttribute(positions, indices[i]));
    }
    samples.push({ mesh, points });
  });
  return samples;
}

function frameModel(holder, open, azimuth, elevation) {
  const index = holder.userData.chapterIndex;
  const pose = holder.name + "/" + open;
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
  let zoom = view.zoom, panX = view.x, panY = view.y;
  if (returnFraming) {
    const k=1-smooth(0,420,performance.now()-returnFraming.start);
    if (!k || zoom !== 1) returnFraming=null;
    else {
      zoom += k * (returnFraming.zoom-1);
      panX += k * returnFraming.x;
      panY += k * returnFraming.y;
      invalidate();
    }
  }
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
  // Pan in image space to let a close-up reach the edges of a model.
  camera.projectionMatrix.elements[8] = -panX;
  camera.projectionMatrix.elements[9] = -panY;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return studio.render(scene, camera, floor, pose);
}

function aperture(local) {
  return smooth(.14,.55,local)*(1-smooth(.70,1,local));
}

async function prepareMechanism(holder, index) {
  const rig = holder.userData.rig;
  rig.loading = true;
  try {
    let study;
    if (index < 3) {
      const file = chapters[index].file + "-interior";
      const result = await loader.loadAsync("assets/3d/gallery/" + file + ".glb?v=film1");
      study = result.scene.getObjectByName(chapters[index].key);
      if (!study) throw new Error("Missing components for " + file);
      studio.style(study, false);
    }
    assemblies.prepareOpening(rig,study);
    rig.error = false;
  } catch (error) {
    rig.error = true;
    console.warn("The exterior is available. Internal parts could not load.", error);
  } finally {
    rig.loading = false;
    if (index === activeChapter) invalidate();
  }
}

function animateChapter(holder,index,local) {
  const rig=holder.userData.rig;
  const target=aperture(local);
  if (target && !rig.setOpen && !rig.loading && !rig.error) prepareMechanism(holder,index);
  const busy=Boolean(target && rig.loading);
  const retry=Boolean(target && rig.error);
  if (shell.getAttribute("aria-busy")!==String(busy)) shell.setAttribute("aria-busy",String(busy));
  const retryButton = $("#retry-model");
  if (retryButton.hidden === retry) retryButton.hidden = !retry;
  const message = busy ? t("Loading 3D models") : "";
  if (status.textContent !== message) status.textContent=message;
  const now=performance.now();
  if (rig.setOpen && rig.fraction !== target) {
    const dt = lastFrame ? Math.min(95,now-lastFrame) : 0;
    const step=dt / (rig.parts.door ? 1680 : 1460);
    rig.fraction += clamp(target-rig.fraction,-step,step);
    if (Math.abs(target-rig.fraction)<.00001) rig.fraction=target;
    rig.setOpen(rig.fraction);
    if (rig.fraction !== target) {
      lastFrame=now;
      previewMovement();
    } else lastFrame=0;
  } else lastFrame=0;
  if (needsResize) applySize();
  const open=rig.fraction;
  const mix=smooth(0,1,open);
  const closed = chapters[index];
  const yaw=closed.angle + ([.43,-.035,.035,-.5,-.29,.34][index]-closed.angle)*mix + view.yaw;
  const pitch=clamp(closed.pitch + ([.25,.12,.12,.255,.21,.23][index]-closed.pitch)*mix + view.pitch,.05,1.12);
  stage.dataset.opening=open.toFixed(5);
  stage.dataset.assembly=holder.uuid;
  return frameModel(holder,open,yaw,pitch);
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
  timeline.value = String(progress);
  timeline.style.setProperty("--progress", progress * 100 + "%");
  syncInterior();
  const file = modelFile();
  const holder = groups.get(file);
  if (!holder) {
    // Keep the correct still under the caption during loading or a failed request.
    if (!pending.has(file) && !failed.has(file)) loadModel(active, file);
    showStill();
    return;
  }
  if (!poster.hidden) {
    poster.hidden = true;
    canvas.style.visibility = "";
    setStillAccessibility(false);
    shell.removeAttribute("aria-busy");
    $("#retry-model").hidden = true;
    localizeControls();
    updateControls();
  }
  groups.forEach(group => { group.visible = group === holder; });
  const start = performance.now();
  lastTriangles = animateChapter(holder, active, local);
  stage.dataset.model = file + (holder.userData.rig.fraction>0 ? "-interior" : "");
  frameTimes.push(performance.now()-start);
  if (frameTimes.length > 180) frameTimes.shift();
  stage.dataset.chapter = String(active + 1);
  stage.dataset.localProgress = local.toFixed(4);
  stage.dataset.progress = progress.toFixed(6);
  stage.dataset.triangles = String(lastTriangles);
  stage.dataset.renderMs = (frameTimes.reduce((a,b)=>a+b,0)/frameTimes.length).toFixed(2);
  stage.dataset.pose = JSON.stringify(holder.userData.rig.root.children
    .filter(part => /door|bonnet|hood|welded/.test(part.name))
    .map(part => ({ n: part.name, p: part.position.toArray(), r: part.rotation.toArray() })));
  if (firstFrame) {
    firstFrame = false;
    window.dispatchEvent(new CustomEvent("aztexnoqaz-preview-ready"));
  }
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
  needsResize = true;
  invalidate();
}

// Resizing the drawing buffer clears it. Do it in the same frame as the
// next draw so the viewport never flashes empty as inspection settles.
function applySize() {
  needsResize = false;
  if (!renderer || !camera) return;
  if (canvas.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const stillPixels = viewer.closest("dialog") && !navigator.connection?.saveData ? 2000000 : 1400000;
  const limit = Math.sqrt((moving ? (drag ? 280000 : 510000) : stillPixels) / (width * height));
  const ratio = moving && drag?.touch ? 1 : clamp(window.devicePixelRatio || 1, 1.25, 2);
  renderer.setDrawingBufferSize(width, height, Math.min(ratio, limit));
  camera.aspect = width / height;
}

async function boot() {
  try {
    // This viewer draws on demand. WebKit can otherwise display the previous
    // product until the next interaction, even after the caption has changed.
    const context = canvas.getContext("webgl2", {
      alpha: true, antialias: false, preserveDrawingBuffer: true
    });
    if (!context) return usePosters();
    const [library, { GLTFLoader }, { createStudio }, mechanics] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("./gallery/product-studio.js?v=20261217-motion1"),
      import("./gallery/assemblies.js?v=20261217-motion1")
    ]);
    THREE = library;
    assemblies = mechanics;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    renderer.localClippingEnabled = true;
    renderer.setClearColor(0x000000, 0);
    renderer.debug.onShaderError = () => { throw new Error("Unsupported rendering shader."); };
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    studio = createStudio(renderer, scene);
    loader = new GLTFLoader();
    // Decode the embedded PNGs through img-src. ImageBitmapLoader fetches
    // blob URLs, which our production connect-src policy deliberately excludes.
    loader.register(parser => {
      parser.textureLoader = new THREE.TextureLoader(loader.manager);
      return { name: "GalleryImageLoader" };
    });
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
      get loaded() {
        const rig = groups.get(modelFile())?.userData.rig;
        return Boolean(loaded && !staticView && rig && stage.dataset.model &&
          Number(stage.dataset.chapter) === activeChapter+1 && !rig.loading &&
          Math.abs(rig.fraction-aperture(progress*chapters.length-activeChapter))<.00001);
      },
      setProgress(value) { goToProgress(value, true); },
      dispose() { clearTimeout(settleTimer); cancelAnimationFrame(raf); studio.dispose(); renderer.dispose(); }
    };
  } catch (error) {
    usePosters();
    console.warn("Using the static catalogue views.", error);
  }
}

function modelFile() {
  const product = chapters[activeChapter];
  return product.file;
}

function setStillAccessibility(still) {
  shell.tabIndex = still ? 0 : -1;
  if (still) {
    shell.setAttribute("role", "img");
    shell.setAttribute("aria-labelledby", "caption-title caption-detail");
    shell.setAttribute("aria-describedby", "model-description model-keys");
  } else {
    shell.removeAttribute("role");
    shell.removeAttribute("aria-labelledby");
    shell.removeAttribute("aria-describedby");
  }
  shell.classList.toggle("is-static", still);
}

function showStill() {
  const variant = showingInterior() && (staticView || failed.has(modelFile())) ? "opening" : "chapter";
  const src = "assets/3d/gallery/" + variant + "-" + (activeChapter + 1) + ".webp?v=20261217-motion1";
  if (poster.getAttribute("src") !== src) poster.src = src;
  delete stage.dataset.model;
  poster.hidden = false;
  canvas.style.visibility = "hidden";
  setStillAccessibility(true);
  shell.setAttribute("aria-busy", String(!staticView && !failed.has(modelFile())));
  const retry = $("#retry-model");
  retry.hidden = !failed.has(modelFile()) || staticView;
  localizeControls();
  updateControls();
}

async function loadModel(index, file) {
  pending.add(file);
  try {
    const gltf = await loader.loadAsync("assets/3d/gallery/" + file + ".glb?v=film1");
    const source = gltf.scene.getObjectByName(chapters[index].key);
    if (!source) throw new Error("Missing model " + file);
    const holder = new THREE.Group();
    holder.name = file;
    holder.userData.chapterIndex = index;
    const bounds = new THREE.Box3().setFromObject(source);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    // Retain the shared dequantization scale and offset of the film mesh.
    const fit = 2.95 / Math.max(size.x, size.y, size.z);
    studio.styleExterior(source);
    holder.userData.rig = assemblies.articulate(source,file,fit,center);
    holder.add(holder.userData.rig.root);
    holder.visible = false;
    holder.userData.samples = sampleSurfaces(holder);
    scene.add(holder);
    groups.set(file, holder);
  } catch (error) {
    failed.add(file);
    console.warn("Using the matching still for " + file, error);
  } finally {
    pending.delete(file);
    // A previous selection may finish out of order. Render only the current one.
    if (file === modelFile() && !staticView) invalidate();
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
  setStillAccessibility(!interactive);
  viewer.classList.toggle("awaiting-model", !interactive && !staticView);
  if (!interactive) poster.hidden = false;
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

// Catalogue-only visits need neither Three.js nor model downloads.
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
  return local > .14 && local < 1 - .000001;
}

function syncInterior() {
  interior.hidden = !loaded && !staticView;
  const inside = showingInterior();
  const localized = languageCopy();
  const note = inside ? localized.conceptual : activeChapter === 3 ? localized.variant
    : activeChapter === 4 ? localized.cad : localized.exterior;
  const caption = $("#caption-status");
  if (caption.textContent !== note) caption.textContent = note;
  const text = (inside ? localized.inside : localized.outside)[activeChapter];
  if (description.textContent !== text) description.textContent = text;
  const prompt = t(inside ? "Close model" : activeChapter >= 4 ? "Cutaway" : "Open model");
  if (interior.title !== prompt) {
    interior.title = prompt;
    interior.setAttribute("aria-label",prompt);
    interior.querySelector("span").textContent=prompt;
  }
  const pressed = String(inside);
  if (interior.getAttribute("aria-pressed") !== pressed) interior.setAttribute("aria-pressed", pressed);
}

function centerView() {
  returnFraming = null;
  Object.assign(view, { zoom: 1, yaw: 0, pitch: 0, x: 0, y: 0 });
  detail.setAttribute("aria-pressed", "false");
}

function updateControls() {
  toolBar.hidden = !loaded && !staticView;
  const still = staticView || failed.has(modelFile());
  $("#model-hint").hidden = still;
  $("#model-hint span").textContent = t(view.zoom > 1 ? "Drag to move" : "Drag to rotate");
  $('[data-action="zoom-out"]').disabled = view.zoom <= 1;
  $('[data-action="zoom-in"]').disabled = view.zoom >= 3;
  $('[data-action="left"]').hidden = $('[data-action="right"]').hidden = still;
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
        [2.5, .67, .98], [2.1, -.15, .31], [2, .25, .48],
        [2.15, -.12, -.90], [2.3, 1.04, .74], [2.35, .63, -.51]
      ];
      const interiorTargets = [[1.85,.19,-.24],[1.82,-.72,0],[1.82,.72,0],[1.95,0,.03],[2.25,.46,.43],[1.84,0,.13]];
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
  if (action !== "drag" || staticView || !poster.hidden) updateControls();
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
    // Animate the assembly in place. Keep the user's inspection angle.
    if (view.zoom > 1) {
      if (!staticView) returnFraming={...view,start:performance.now()};
      view.x = view.y = 0;
      view.zoom = 1;
      detail.setAttribute("aria-pressed","false");
      updateControls();
    }
    goToProgress((activeChapter + (showingInterior() ? .012 : .61)) / chapters.length);
    syncInterior();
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
    (inspectionOrigin || expand).focus({ preventScroll: true });
    inspectionOrigin = null;
  });
}

// Reuse one WebGL context, including when a product dialog launches inspection.
let inspectionOrigin;
document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-inspect]");
  if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  inspectionOrigin = trigger;
  startViewer();
  chapterButtons[Number(trigger.dataset.inspect)]?.click();
  expand.click();
});

function initializeViewer() {
  bindInspection();
  $("#studio-tone").addEventListener("click", event => {
    const light = viewer.classList.toggle("light-studio");
    event.currentTarget.setAttribute("aria-pressed", String(light));
  });
  $("#retry-model").addEventListener("click", () => {
    failed.delete(modelFile());
    const rig = groups.get(modelFile())?.userData.rig;
    if (rig) rig.error = false;
    $("#retry-model").hidden = true;
    invalidate();
  });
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
