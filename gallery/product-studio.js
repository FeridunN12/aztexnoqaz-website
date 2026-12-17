// Loaded with Three.js only when the gallery is visible.
import * as THREE from "three";

// An off-camera light tent. The rectangles are reflected in metal, curved
// instrument windows and edges through Three's roughness-filtered environment.
function lightTent(renderer, scene) {
  const room = new THREE.Scene();
  const panel = new THREE.PlaneGeometry();
  room.background = new THREE.Color(0.022, 0.032, 0.05);
  function softbox(x, y, z, width, height, intensity, color = 0xffffff) {
    const material = new THREE.MeshBasicMaterial({ color });
    material.color.multiplyScalar(intensity);
    const mesh = new THREE.Mesh(panel, material);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    mesh.scale.set(width, height, 1);
    room.add(mesh);
  }
  softbox(-4, 4, 3.5, 5, 6, 6.4, 0xfff6ea);
  softbox(4, 2, 2, 1.15, 6.5, 5, 0xd7e9ff);
  softbox(4, 2, 0.8, 0.23, 6.5, 9);
  softbox(1.5, 4, -4, 7, 2.4, 10, 0xdfedff);
  softbox(-4, 0, -2, 1, 7, 5.3, 0xc3ddff);
  softbox(0, -5, 0, 15, 15, 0.35, 0xc0cddb);
  softbox(0, -0.5, 4, 5, 1.5, 0.38, 0xfff2d6);
  const generator = new THREE.PMREMGenerator(renderer);
  const lighting = generator.fromScene(room, 0.015);
  scene.environment = lighting.texture;
  scene.environmentIntensity = 0.94;
  generator.dispose();
  panel.dispose();
  room.children.forEach(child => child.material.dispose());

  const key = new THREE.DirectionalLight(0xffefd9, 1.2);
  key.position.set(-4, 6, 4);
  const edge = new THREE.DirectionalLight(0xc8e0ff, 1.8);
  edge.position.set(4, 3, -5);
  scene.add(key, edge);
  return lighting;
}

// Base color, metalness, roughness, fine surface relief and linear brushing.
// These are visual treatments, never material specifications.
const finishes = {
  casting: [0xbebdbb, 0.76, 0.395, 0.084],
  powder: [0xced0d0, 0.56, 0.415, 0.055],
  aluminum: [0xbfc3c5, 0.92, 0.28, 0.042, 0.52],
  steel: [0xb5bcc4, 0.97, 0.235, 0.032, 0.82],
  zinc: [0xbdc3c6, 0.91, 0.23, 0.035, 0.3],
  brass: [0xd6a259, 0.91, 0.255, 0.028, 0.75],
  graphite: [0x252a30, 0.05, 0.41, 0.04],
  seal: [0x171b1f, 0.01, 0.63, 0.048],
  lacquer: [0xe3e6e5, 0.15, 0.31, 0.025],
  coated: [0xc1c6c7, 0.28, 0.43, 0.045],
  keypad: [0xe9ebe9, 0.02, 0.4, 0.035],
  display: [0x61777b, 0.20, 0.13, 0],
  liquidCrystal: [0x51687a, 0.22, 0.145, 0],
  lens: [0x152736, 0.23, 0.1, 0],
  red: [0xcb2322, 0.055, 0.27, 0.02],
  board: [0x095540, 0.22, 0.34, 0.02],
  terminal: [0x41494f, 0.06, 0.46, 0.022],
  blue: [0x1d548b, 0.13, 0.35, 0.019],
  cell: [0xdcd9bc, 0.22, 0.37, 0.014],
};

const byMaterial = {
  "BROEN neutral satin steel appearance": "steel",
  "BROEN dark handle appearance": "graphite",
  "White industrial powder coat": "lacquer",
  "Enclosure interior coating": "coated",
  "Zinc plated steel": "zinc",
  "Graphite polymer and shadow seals": "graphite",
  "Satin aluminum alloy": "aluminum",
  "Warm brass fitting": "brass",
  "Elastomer seal appearance": "seal",
  "ESKA red protection cap": "red",
  "Deep green circuit board": "board",
  "Optical glass and LCD": "display",
  "Molded terminal block": "terminal",
  "Deep industrial blue coating": "blue",
  "Battery wrapper, illustrative cream": "cell",
};

function selectFinish(name, source) {
  if (/seal|gasket|recess|bore plug/i.test(name)) return "seal";
  if (/optical port|optical interface$|register lens/.test(name)) return "lens";
  if (name === "EK280 blank LCD") return "liquidCrystal";
  if (name === "ERG front machined lip") return "brass";
  if (name === "ERG front body") return "recessedCasting";
  if (name.startsWith("ERG ") && source.includes("powder")) return "powder";
  if (/^(ERG|EGV) /.test(name)) {
    if (/flange face|machined|cover flange|crown|upper adjustment|side end cap/.test(name)) return "aluminum";
    if (/powder|interior coating/.test(source)) return "casting";
  }
  if (/MACBAT key \d|EK280 direction key/.test(name)) return "keypad";
  if (/NATEK (lower formed|folded edge|register housing)/.test(name)) return "lacquer";
  if (name === "NATEK register inset") return "keypad";
  if (name.startsWith("NATEK threaded connection")) return "zinc";
  if (name.startsWith("MACBAT cable gland")) return "graphite";
  return byMaterial[source];
}

// Repeatable object-space microstructure, including the STEP meshes without UVs.
function microstructure() {
  const size = 256;
  const bytes = new Uint8Array(size * size * 4);
  let seed = 19377;
  for (let i = 0; i < bytes.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bytes[i] = seed >>> 24;
  }
  const map = new THREE.DataTexture(bytes, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.generateMipmaps = true;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  return map;
}

function finishMaterial(name, texture) {
  const [color, metalness, roughness, relief, brush = 0] = finishes[name === "recessedCasting" ? "powder" : name];
  const material = new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide });
  material.name = name;
  return surfaceDetail(material, texture, relief, brush);
}

// Retain the film's palette, metalness, roughness and printed textures.
// A small object-space grain keeps the castings and fittings legible up close.
function surfaceDetail(material, texture, relief, brush) {
  const name = material.name;
  const glass = ["lens", "display", "liquidCrystal", "lcd"].includes(name);
  material.onBeforeCompile = shader => {
    shader.uniforms.surfaceNoise = { value: texture };
    shader.uniforms.finish = { value: new THREE.Vector2(relief, brush) };
    shader.uniforms.hasRecess = { value: name === "recessedCasting" ? 1 : 0 };
    shader.uniforms.isWindow = { value: glass ? 1 : 0 };
    shader.vertexShader = "varying vec3 vLocal, vNormalLocal;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position; vNormalLocal = normal;"
    );
    shader.fragmentShader = `
      varying vec3 vLocal, vNormalLocal;
      uniform float isWindow, hasRecess;
      uniform mat3 normalMatrix;
      uniform sampler2D surfaceNoise;
      uniform vec2 finish;
    ` + shader.fragmentShader.replace("#include <roughnessmap_fragment>", `
      #include <roughnessmap_fragment>
      vec3 weights = pow(abs(vNormalLocal), vec3(4.0));
      weights /= max(0.001, dot(weights, vec3(1.0)));
      vec3 p = vLocal * 1.24;
      vec3 surface = weights.x * texture2D(surfaceNoise, p.yz).rgb
                   + weights.y * texture2D(surfaceNoise, p.xz).rgb
                   + weights.z * texture2D(surfaceNoise, p.xy).rgb - 0.5;
      vec3 pores = texture2D(surfaceNoise, (p.xy + p.z * vec2(.37, .82)) * .4).rgb - 0.5;
      float grain = texture2D(surfaceNoise, vec2(p.x*0.025, p.y*2.7 + p.z*0.06)).a - 0.5;
      float rough = finish.x * (surface.r + pores.r * 0.38) + finish.y * grain * 0.18;
      roughnessFactor = clamp(roughnessFactor + rough, 0.065, 0.94);
      diffuseColor.rgb *= 1.0 + rough * 0.85;
    `).replace("#include <normal_fragment_maps>", `
      #include <normal_fragment_maps>
      vec3 bumps = finish.x * (surface + pores * 0.38);
      bumps.y += grain * finish.y * 0.035;
      normal = normalize(normal + normalMatrix * bumps / length(normalMatrix[1]));
      if (isWindow > 0.0) {
        vec3 reflection = reflect(-normalize(vViewPosition), normal);
        float band = reflection.x - reflection.y * .53;
        float highlight = 1.0 - smoothstep(.012, .12, abs(band + .525));
        highlight += .54 * (1.0 - smoothstep(.01, .034, abs(band + .64)));
        diffuseColor.rgb += vec3(.085, .108, .146) * (highlight + .25) + surface * .007;
      }
    `).replace("#include <opaque_fragment>", `
      // The short female connection casts a shadow into the regulator body.
      if (hasRecess > 0.0 && vLocal.z > 0.30) {
        float aperture = distance(vLocal.xy, vec2(0., .65));
        outgoingLight *= .045 + .955 * smoothstep(.14, .21, aperture);
      }
      #include <opaque_fragment>
    `);
  };
  return material;
}

// Printed details visible in the supplier photographs. Keep all labels on
// the moving cover, omit variant numbers, ratings, readings and serial data.
function printFascias(root, graphics) {
  function print(parent, x, y, z, width, height, paint) {
    if (!parent) return;
    const plate = document.createElement("canvas");
    plate.width = width < .12 ? 128 : 512;
    plate.height = Math.round(plate.width * height / width);
    const ctx = plate.getContext("2d");
    ctx.scale(plate.width/512, plate.height/100);
    ctx.textBaseline = "middle";
    const text = (value, left, top, size, color, weight = 700) => {
      ctx.font = weight + " " + size + "px Arial, sans-serif";
      ctx.fillStyle = color;
      ctx.save();
      ctx.translate(left, top);
      ctx.scale(height / width * 5.12, 1);
      ctx.fillText(value, 0, 0);
      ctx.restore();
    };
    paint(ctx, text);
    const map = new THREE.CanvasTexture(plate);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const material = new THREE.MeshStandardMaterial({ map, roughness: 0.41, alphaTest: .34, alphaToCoverage: true });
    const ink = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    ink.position.set(x, y, z);
    parent.add(ink);
    graphics.push(ink);
  }

  const black = "#171b20";
  function arrow(ctx, turn, withStem) {
    ctx.translate(256, 50);
    ctx.scale(5.12, 1);
    ctx.rotate(turn * Math.PI / 2);
    ctx.fillStyle = black;
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(-34, 6);
    ctx.lineTo(34, 6);
    ctx.fill();
    if (withStem) ctx.fillRect(-14, 4, 28, 27);
  }
  if (root.name === "PLUM_MACBAT_5") {
    const lid = root.getObjectByName("MACBAT_HINGE");
    print(lid, .84, .596, .134, 1.28, .112, (_, text) => {
      text("MacBAT 5", 4, 33, 53, "white");
      text("volume conversion device", 4, 79, 24, "white", 500);
      text("PLUM", 441, 39, 45, "white");
    });
    const labels = ["esc", 0, "enter", -1, 1, 2];
    lid.children.forEach(part => {
      const match = part.userData.name?.match(/^MACBAT key (\d)$/);
      if (!match) return;
      print(lid, part.position.x, part.position.y, .171, .068, .068, (ctx, text) => {
        const label = labels[Number(match[1])];
        if (typeof label === "number") arrow(ctx, label, true);
        else {
          ctx.textAlign = "center";
          text(label, 256, 52, label === "esc" ? 37 : 31, black);
        }
      });
    });
  } else if (root.name === "HONEYWELL_ELSTER_EK280") {
    const lid = root.getObjectByName("EK280_COVER");
    print(lid, -.12, 1.332, .236, 1.07, .069, (_, text) => {
      text("EK280", 1, 53, 78, black);
      text("Volume Conversion Device", 98, 56, 57, black, 500);
    });
    print(lid, .52, .928, .286, .205, .064, (_, text) => text("elster", 20, 52, 94, black));
    const arrows = [0, 2, -1, 1];
    lid.children.forEach(part => {
      const match = part.userData.name?.match(/^EK280 direction key (\d)$/);
      if (match) print(lid, part.position.x, part.position.y, .301, .08, .08, ctx => {
        arrow(ctx, arrows[Number(match[1])], false);
      });
    });
  }
}

export function createStudio(renderer, scene) {
  const lighting = lightTent(renderer, scene);
  const texture = microstructure();
  const library = new Map();
  const graphics = [];
  const compositor = createCompositor(renderer);
  return {
    styleExterior(root) {
      root.traverse(object => {
        if (!object.isMesh) return;
        const material = object.material;
        if (material.name.startsWith("Plate_") && !material.map) throw new Error("Missing film artwork");
        if (material.map) {
          material.map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          return;
        }
        const metal = material.metalness > .6;
        surfaceDetail(material, texture, metal ? .038 : .025, metal ? .28 : 0);
      });
    },
    style(root, includeFascia = true) {
      root.traverse(object => {
        if (!object.isMesh) return;
        const name = object.userData.name || object.name;
        const finish = selectFinish(name, object.material.name);
        if (!finish || object.material.map) return;
        if (!library.has(finish)) library.set(finish, finishMaterial(finish, texture));
        object.material = library.get(finish);
      });
      if (includeFascia) printFascias(root, graphics);
    },
    render: compositor.render,
    dispose() {
      for (const ink of graphics) {
        ink.geometry.dispose();
        ink.material.map.dispose();
        ink.material.dispose();
      }
      library.forEach(material => material.dispose());
      lighting.dispose();
      texture.dispose();
      compositor.dispose();
    }
  };
}

// Render a small height map looking up from the floor. Storing separate
// distance bands in the mip chain keeps the contact edge sharper than the
// shadow from elevated parts. The floor is transparent outside the shadow.
const heightShader = `
  void main() {
    float h = gl_FragCoord.z * 6.0;
    gl_FragColor = exp(-h * vec4(25.0, 7.0, 2.4, 0.9));
  }
`;

const compositeShader = `
  varying vec2 uvScreen;
  uniform sampler2D colorMap;
  uniform sampler2D zMap;
  uniform sampler2D heights;
  uniform vec2 texel;
  uniform mat4 unproject;
  uniform mat4 cameraWorld;
  uniform float floorY;

  vec3 pointAt(vec2 uv) {
    vec4 p = unproject * vec4(uv * 2.0 - 1.0, texture2D(zMap, uv).x * 2.0 - 1.0, 1.0);
    return p.xyz / p.w;
  }

  float contact(vec3 ray) {
    vec3 worldRay = mat3(cameraWorld) * ray;
    if (worldRay.y >= -0.001) return 0.0;
    vec3 eye = cameraWorld[3].xyz;
    vec3 hit = eye + worldRay * (floorY - eye.y) / worldRay.y;
    vec2 uv = hit.xz / 7.0 + 0.5;
    if (any(greaterThan(abs(uv - 0.5), vec2(0.5)))) return 0.0;
    float shadow = textureLod(heights, uv, 0.8).r * 0.50;
    shadow += textureLod(heights, uv, 2.15).g * 0.39;
    shadow += textureLod(heights, uv, 3.65).b * 0.34;
    shadow += textureLod(heights, uv - vec2(0.015, -0.012), 4.65).a * 0.33;
    vec2 edge = min(uvScreen, 1.0 - uvScreen);
    vec2 footprint = min(uv, 1.0 - uv);
    float margin = min(min(edge.x, edge.y), min(footprint.x, footprint.y));
    return min(shadow, 0.90) * smoothstep(0.0, .068, margin);
  }

  // Use one-sided derivatives to keep occlusion inside silhouettes and
  // a fixed spiral to prevent temporal noise on stationary hardware.
  vec3 tangentAt(vec3 p, vec2 delta) {
    vec3 a = pointAt(uvScreen + delta) - p;
    vec3 b = p - pointAt(uvScreen - delta);
    return abs(a.z) < abs(b.z) ? a : b;
  }

  float occlusion(vec3 p) {
    vec3 dx = tangentAt(p, vec2(texel.x, 0.0));
    vec3 dy = tangentAt(p, vec2(0.0, texel.y));
    vec3 n = normalize(cross(dx, dy));
    vec2 radius = 0.10 / max(0.25, -p.z) / vec2(unproject[0][0], unproject[1][1]);
    float phase = fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)) * 52.982) * 6.283;
    vec2 dir = vec2(cos(phase), sin(phase));
    const mat2 spiral = mat2(-0.73737, 0.67549, -0.67549, -0.73737);
    float amount = 0.0;
    for (int i = 0; i < 20; i++) {
      float t = (float(i) + 1.0) / 20.0;
      vec3 v = pointAt(uvScreen + dir * (radius * t*t + texel * 1.5)) - p;
      float distance = length(v);
      amount += max(dot(n, v)/max(distance, 0.0001) - 0.065, 0.0)
                * (1.0 - smoothstep(0.02, 0.33, distance));
      dir = spiral * dir;
    }
    return max(0.16, exp(-amount * 0.23));
  }

  void main() {
    vec4 surface = texture2D(colorMap, uvScreen);
    vec3 p = pointAt(uvScreen);
    float shadow = surface.a < 1.0 ? contact(p) : 0.0;
    vec3 rgb = surface.rgb / max(surface.a, 0.001);
    if (surface.a > 0.0) rgb *= occlusion(p);
    gl_FragColor = vec4(rgb, surface.a + (1.0 - surface.a) * shadow);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb *= surface.a;
  }
`;

function createCompositor(renderer) {
  const heightTarget = new THREE.WebGLRenderTarget(256, 256, {
    generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter
  });
  const underside = new THREE.OrthographicCamera(-3.5, 3.5, 3.5, -3.5, 0.001, 6);
  underside.up.set(0, 0, 1);
  const heightMaterial = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: heightShader
  });

  const target = new THREE.WebGLRenderTarget(1, 1, {
    depthTexture: new THREE.DepthTexture(1, 1),
    type: renderer.extensions.has("EXT_color_buffer_float") ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: Math.min(4, renderer.capabilities.maxSamples)
  });
  const uniforms = {
    colorMap: { value: target.texture },
    zMap: { value: target.depthTexture },
    heights: { value: heightTarget.texture },
    texel: { value: new THREE.Vector2() },
    unproject: { value: null },
    cameraWorld: { value: null },
    floorY: { value: 0 }
  };
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: "varying vec2 uvScreen; void main(){ uvScreen=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: compositeShader
  }));
  screen.frustumCulled = false;
  const pixels = new THREE.Vector2();
  let shadowPose;
  return {
    render(scene, camera, floorY, pose) {
      if (pose !== shadowPose) {
        underside.position.set(0, floorY - 0.004, 0);
        underside.lookAt(0, floorY + 1, 0);
        renderer.setRenderTarget(heightTarget);
        scene.overrideMaterial = heightMaterial;
        renderer.render(scene, underside);
        scene.overrideMaterial = null;
        shadowPose = pose;
      }
      renderer.getDrawingBufferSize(pixels);
      target.setSize(pixels.x, pixels.y);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      const triangles = renderer.info.render.triangles;
      uniforms.texel.value.set(1 / pixels.x, 1 / pixels.y);
      uniforms.unproject.value = camera.projectionMatrixInverse;
      uniforms.cameraWorld.value = camera.matrixWorld;
      uniforms.floorY.value = floorY;
      renderer.setRenderTarget(null);
      renderer.render(screen, camera);
      return triangles;
    },
    dispose() {
      heightTarget.dispose();
      target.dispose();
      heightMaterial.dispose();
      screen.material.dispose();
      screen.geometry.dispose();
    }
  };
}
