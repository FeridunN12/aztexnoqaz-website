// Equipment photos are fitted, never covered. Use the same dimensions, fallback
// and loading rules in the catalogue, staff workspace and editor.
(() => {
  function describe(image, failed = false) {
    if (!image.matches(".equipment-frame img, .equipment-photo")) return;
    if (failed && image.dataset.original && image.getAttribute("src") !== image.dataset.original) {
      image.removeAttribute("srcset");
      image.src = image.dataset.original;
      return;
    }
    const frame = image.closest(".equipment-frame");
    image.classList.toggle("missing-photo", failed);
    if (frame) {
      frame.dataset.fallback = window.AzTexnoI18n?.t("Photo unavailable") || "Photo unavailable";
      if (frame.id === "inspect-photo") frame.disabled = failed;
    }
    if (failed) return;
    const { naturalWidth: w, naturalHeight: h } = image;
    const size = Math.max(w, h);
    image.style.setProperty("--photo-limit", Math.max(100, size * 1.5) + "px");
    image.dataset.format = size < 300 ? "small" : w > h * 1.35 ? "wide"
      : h > w * 1.35 ? "tall" : "standard";
  }
  for (const event of ["load", "error"]) {
    document.addEventListener(event, ({ target }) => {
      if (target instanceof HTMLImageElement) describe(target, event === "error");
    }, true);
  }
  window.addEventListener("aztexnogaz:languagechange", () => {
    document.querySelectorAll(".missing-photo").forEach(image => describe(image, true));
  });

  // Trim only exact, contiguous transparent or solid-white margins. A single
  // nonwhite pixel (including a fine line, a cable or a label) expands the box.
  function bounds(context, width, height) {
    const data = context.getImageData(0, 0, width, height).data;
    let left = width, top = height, right = -1, bottom = -1;
    const clear = data[3] === 0;
    for (let y = 0, i = 0; y < height; y++) {
      for (let x = 0; x < width; x++, i += 4) {
        if (clear ? data[i + 3] === 0 :
          data[i] === 255 && data[i + 1] === 255 && data[i + 2] === 255 && data[i + 3] === 255) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
    }
    if (right < left) return null;
    const pad = Math.ceil(Math.max(right - left + 1, bottom - top + 1) * .055);
    const x = Math.max(0, left - pad), y = Math.max(0, top - pad);
    const w = Math.min(width, right + pad + 1) - x, h = Math.min(height, bottom + pad + 1) - y;
    return w * h < width * height * .83 ? { x, y, w, h } : null;
  }

  async function encode(decoded, file, trim, position) {
    const source = document.createElement("canvas");
    const factor = Math.min(1, 2000 / Math.max(decoded.width, decoded.height));
    const width = source.width = Math.max(1, Math.round(decoded.width * factor));
    const height = source.height = Math.max(1, Math.round(decoded.height * factor));
    const ctx = source.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(decoded.source, 0, 0, width, height);
    const area = (trim && bounds(ctx, width, height)) || { x: 0, y: 0, w: width, h: height };
    const out = document.createElement("canvas");
    const align = position === "start" ? .08 : .92;
    // Transparent padding persists an explicit non-centred composition, without
    // relying on per-browser state or a change to the published media URL.
    for (const [limit, quality] of [[1800,.9], [1600,.84], [1400,.8], [1200,.75], [960,.72], [540,.7]]) {
      const scale = Math.min(1, limit / Math.max(area.w, area.h));
      const w = Math.max(1, Math.round(area.w * scale));
      const h = Math.max(1, Math.round(area.h * scale));
      out.width = position === "center" ? w : Math.max(w,h);
      out.height = position === "center" ? h : Math.max(w,h);
      const target = out.getContext("2d");
      target.imageSmoothingQuality = "high";
      target.drawImage(source, area.x, area.y, area.w, area.h,
        Math.round((out.width - w) * align), Math.round((out.height - h) * align), w, h);
      // Browsers without WebP encoding return a lossless PNG with its alpha intact.
      const blob = await new Promise(resolve => out.toBlob(resolve, "image/webp", quality));
      if (blob && blob.size <= 900000 && ["image/png", "image/webp"].includes(blob.type)) {
        const name = file.name.replace(/\.[^.]+$/, "") || "product";
        return new File([blob], name + "." + blob.type.slice(6), { type: blob.type });
      }
    }
    throw new Error(window.AzTexnoI18n.t("This photo could not be optimized. Choose a smaller image."));
  }
  window.EquipmentMedia = { encode, describe };
})();
