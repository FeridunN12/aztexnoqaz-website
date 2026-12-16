#include "mesh.h"
#include "plant.h"
#include "products.h"
RTCDevice engine;
RTCScene scene;
bool plant = false;
float span = 1;
bool controlStage = false;
int W, H;
V cam, fwd, side, up;
float scale, ts, exposure, style, anchor;
struct Texture {
  int w = 0, h = 0;
  vector<V> data;
  void load(string file) {
    ifstream f(file, ios::binary);
    if (!f) return;
    f.read((char*)&w, 4);
    f.read((char*)&h, 4);
    data.resize(w * h);
    f.read((char*)data.data(), 12 * w * h);
  }
  V fetch(UV uv) {
    float x = sat(uv.u) * (w - 1), y = sat(uv.v) * (h - 1);
    int i = clamp(int(x), 0, w - 2), j = clamp(int(y), 0, h - 2);
    V* t = &data[i + j * w];
    return mix(mix(t[0], t[1], x - i), mix(t[w], t[w + 1], x - i), y - j);
  }
} labels[13];
float noiseTable[1024 * 1024];
float noise(float x, float y) {
  int i = floorf(x), j = floorf(y);
  float a = smooth(x - i), b = smooth(y - j);
  float *p = &noiseTable[(j & 1023) * 1024], *q = &noiseTable[((j + 1) & 1023) * 1024];
  return lerp(lerp(p[i & 1023], p[(i + 1) & 1023], a), lerp(q[i & 1023], q[(i + 1) & 1023], a), b);
}
float cloud(float x, float y) {
  float n = 0, f = .55;
  for (int k = 0; k < 8; k++) {
    n += noise(x, y) * f;
    float b = x * 1.93 - y * .61;
    y = y * 1.93 + x * .61;
    x = b;
    f *= .54;
  }
  return n;
}
struct Hit {
  V pos, n;
  float t;
  int m;
  UV uv;
};
inline Hit cast(V p, V d, float far = 1e5f) {
  RTCRayHit s;
  s.ray = {p.x, p.y, p.z, .00035f, d.x, d.y, d.z, 0, far, ~0u, 0, 0};
  s.hit.geomID = RTC_INVALID_GEOMETRY_ID;
  rtcIntersect1(scene, &s);
  if (s.hit.geomID == RTC_INVALID_GEOMETRY_ID) return {p + d * far, Z, far, -1};
  auto [i, j, k, m] = faces[s.hit.primID];
  float a = s.hit.u, b = s.hit.v, c = 1 - a - b;
  V n = (normals[i] * c + normals[j] * a + normals[k] * b).unit();
  if (n.dot(d) > 0) n = -n;
  UV st;
  if (m >= plate)
    st = {uv[i].u * c + uv[j].u * a + uv[k].u * b, uv[i].v * c + uv[j].v * a + uv[k].v * b};
  return {p + d * s.ray.tfar, n, s.ray.tfar, m, st};
}
inline bool blocked(V p, V d, float far) {
  RTCRay r = {p.x, p.y, p.z, .004f, d.x, d.y, d.z, 0, far, ~0u, 0, 0};
  rtcOccluded1(scene, &r);
  return r.tfar < 0;
}
struct Field {
  static constexpr int NX = 174, NY = 138, NZ = 52;
  vector<V> data;
  V& cell(int x, int y, int z) { return data[x + NX * (y + NY * z)]; }
  void construct() {
    data.resize(NX * NY * NZ);
    for (auto l : glows) {
      V p = l.p + V(87, 38, 1);
      for (int z = max(0, (int)p.z - 6); z <= min(NZ - 1, (int)p.z + 6); z++)
        for (int y = max(0, (int)p.y - 6); y <= min(NY - 1, (int)p.y + 6); y++)
          for (int x = max(0, (int)p.x - 6); x <= min(NX - 1, (int)p.x + 6); x++) {
            V d = V(x, y, z) - p;
            float r = d.dot(d);
            cell(x, y, z) += l.c * (l.r * 3.75 * max(0.f, 1 / (.4f + r) - .022f));
          }
    }
  }
  V at(V pos) {
    V p = pos + V(87, 38, 1);
    int i = int(p.x), j = int(p.y), k = int(p.z);
    if (i < 0 || j < 0 || k < 0 || i > NX - 2 || j > NY - 2 || k > NZ - 2) return 0;
    auto l = [&](int y, int z) { return mix(cell(i, y, z), cell(i + 1, y, z), p.x - i); };
    return mix(mix(l(j, k), l(j + 1, k), p.y - j), mix(l(j, k + 1), l(j + 1, k + 1), p.y - j),
               p.z - k);
  }
} lights;
V sky(V d) {
  float h = max(.01f, d.z + .08f);
  float c = cloud(1.7 * d.x / h + 221.4, 1.1 * d.y / h + 52.1);
  float glow = expf(-sq((d.x - .28) * 3.1f) - sq((d.z - .107) * 7));
  V v = mix({.145, .27, .39}, {.009, .042, .125}, sat(d.z * 1.7f)) + V(.31, .155, .078) * glow;
  float f = smooth((c - .39) * 3.2);
  return v * (.27 + .79 * (1 - f)) + V(.052, .074, .11) * (f * sq(c));
}
V industrial(Hit h, V d) {
  if (h.m < 0) return sky(d);
  V p = h.pos, n = h.n, R = d - n * (2 * n.dot(d));
  if (h.m == lamp) return V(1.9, 3.8, 5.5);
  if (h.m == sodium) return V(6, 2.4, .46);
  float dist = sat((h.t - 18) * .0063);
  V env = V(.045, .087, .164) * (.18 + .82 * sat(.5f + n.z * .5f + n.x * .28f - n.y * .26f));
  float a = h.m == iron ? .122 : h.m == metal ? .54 : h.m == steel2 ? .35 : .8;
  float strip = expf(-sq((R.x + .76) * 6.f)) + expf(-sq((R.x - .19) * 16.f)) * .71;
  float fill = .042 + .35 * sat(R.z) + strip * (.51 + .25 * R.z);
  float grain = noise(p.x * 13 + p.y * 8, p.z * 20) * .22 + .78;
  grain *= .64 + .42 * noise(p.z * 1.63, p.y * .31 + p.x * .2);
  grain *= .79 + .27 * noise(p.x * .2 + p.y * .47, p.z * 23);
  V reflect = V(.185, .395, .715) * fill +
              V(.97, .36, .069) * (.72f * expf(-sq((R.x - .73f) * 10.5f)) + .11f * sat(-n.z));
  V l = lights.at(p + n * .64);
  V albedo = h.m == safety ? V(.79, .33, .06) : V(a);
  V color = (env + reflect * (.60f * a) + l * (.45 + sat(n.z) * .44)) * albedo * grain;
  color += l * sq(sat(.45 + R.z * .31 + R.x * .64)) * (1.15 * a);
  return mix(color, V(.048, .107, .194) + V(.115, .055, .022) * expf(-sq((d.x - .34f) * 3.8f)),
             dist * .54f);
}
struct Material {
  V c;
  float metal, r, g;
};
Material materials[] = {{{.53, .54, .52}, .10, .36, .045},
                        {{.51, .49, .43}, .75, .39, .052},
                        {{.59, .61, .62}, .92, .24, .021},
                        {{.87, .465, .143}, .93, .246, .048},
                        {{.67, .42, .18}, .65, .42, .027},
                        {{.59, .009, .014}, .09, .31, .05},
                        {{.008, .01, .013}, 0, .59, .049},
                        {{.026, .028, .032}, .27, .39, .03},
                        {{.001, .001, .002}, 0, .79, 0},
                        {{.65, .655, .623}, 0, .405, .019},
                        {{.61, .62, .646}, .09, .25, .018},
                        {{.01, .012, .014}, 0, .38, .032},
                        {{.049, .081, .078}, .11, .107, .002},
                        {{.004, .012, .047}, 0, .29, .012},
                        {{.74, .75, .73}, 1, .16, .01},
                        {{.012, .013, .016}, .02, .52, .025},
                        {{.37, .392, .397}, 0, .42, .029},
                        {{.112, .116, .111}, .69, .341, .043},
                        {{.91, .56, .052}, .05, .31, .02},
                        {{.033, .057, .089}, .31, .41, .018},
                        {{.11, .128, .148}, .42, .34, .026},
                        {{.43, .44, .46}, .91, .24, .018},
                        {{.032, .04, .05}, .55, .37, .025},
                        {{.5, .5, .5}, 0, .5, 0},
                        {{.5, .5, .5}, 0, .5, 0},
                        {{.62, .24, .07}, .87, .32, .021},
                        {{.85, .54, .026}, .25, .25, .02},
                        {{.21, .235, .274}, .7, .32, .02},
                        {{.011, .023, .039}, 0, .34, .015},
                        {{.66, .61, .47}, .89, .30, .028}};
struct Light {
  V dir, dx, dy, power;
  float w, h;
};
Light soft[7];
void setLights() {
  auto put = [](int i, V pos, V col, float w, float h) {
    V d = pos.unit(), x = d.cross(Z).unit();
    soft[i] = {d, x, d.cross(x), col, w, h};
  };
  float t = ts - .5;
  put(0, {-1.f + t * .96f, -.49f, 1.20f}, {.79, .925, 1.13}, .67, .45);
  put(1, {.8, .85, .77}, V(.35, .76, 1.17) * (style == 1 ? .54 : 1.55), .28, .6);
  put(2, {-1, .5, .16}, V(1, .53, .213) * (style == 2 ? .11 : .93), .139, .79);
  put(3, {.47f + t * .42f, -.75f, .146f}, V(.59, .755, 1) * .30, .16, .71);
  put(4, {.11, .28, 1}, V(.69, .86, 1) * .62, .8, .165);
  put(5, {-.17, -1, -.38}, V(.32, .43, .57) * .11, .63, .079);
  put(6, {1, .05, -.07}, V(.99, .53, .24) * (style == 2 ? .16 : .36), .047, .72);
  if (style == 1) {
    soft[0].power = V(1.33, 1.16, .94);
    soft[3].power = V(.47, .44, .39);
  }
}
inline V envSpec(V r, float rough) {
  V c = V(.027, .051, .097) * (.7 + .5 * r.z);
  for (auto& l : soft) {
    float s = r.dot(l.dir);
    if (s < .08) continue;
    float x = abs(r.dot(l.dx)), y = abs(r.dot(l.dy));
    float w = l.w, h = l.h;
    float spread = .024f + rough * rough * .98f;
    float fx = 1.f / (1 + sq(max(0.f, x - w * .62f) / (spread + .35f * w)));
    float fy = 1.f / (1 + sq(max(0.f, y - h * .62f) / (spread + .35f * h)));
    c += l.power *
         (4.4f * sq(fx * fy) * min(1.f, s * 3.f) * sqrtf(w * h / ((w + spread) * (h + spread))));
  }
  return c;
}
V diffuse(V n) {
  V a = V(.022, .048, .095) * (.6f + .42f * n.z);
  for (auto& l : soft) a += l.power * (.78f * sat(n.dot(l.dir) * .97f + .06f));
  return a;
}
V coating(const Hit& h, V d, float ambient, float key, float rim) {
  int m = h.m;
  V p = h.pos, n = h.n;
  Material mat = materials[m < plate ? m : ivory];
  if (m >= plate) {
    mat.c = labels[m - plate].fetch(h.uv);
    mat.r = .44;
    if (m == plate + 2 || m == plate + 3) mat.r = .34;
    if (m <= plate + 3) {
      auto& tex = labels[m - plate];
      float u = .43f * (scale * h.t) / (m == plate + 3 ? 30 : m == plate + 2 ? 97 : 157);
      float v = 1.09 * u;
      UV t = h.uv;
      mat.c = (mat.c * 1.65f + tex.fetch({t.u - u, t.v - v}) + tex.fetch({t.u + u, t.v - v}) +
               tex.fetch({t.u - u, t.v + v}) + tex.fetch({t.u + u, t.v + v})) /
              5.65f;
    }
  }
  float u = p.x + p.y * .693f, v = p.z + p.y * .77f;
  float patch = noise(u * .21, v * .21) - .5f, fine = noise(u * 5.1, v * 5.1) - .5f;
  float rough = mat.r + .043f * patch + .043f * fine;
  float grain = noise(u * 9, v * 9) - .5f;
  float brush = 0;
  if (mat.metal > .6f) brush = noise((u + v) * .51, v * 21) - .5f;
  V b = mat.c * (1.f + .26f * mat.g * patch + (fine + grain + brush) * mat.g * 2.f);
  n = (n + V(fine, grain, noise(u * 7.27f + 24, v * 6.37f) - .5f + brush) * (mat.g * .94f)).unit();
  float a = sat(-n.dot(d));
  V R = d + n * (a * 2);
  float t = sq(1 - a);
  float fres = t * t * (1 - a);
  V F0 = mix(.041f, b, mat.metal), F = mix(F0, .96f, fres);
  V light = diffuse(n) -
            soft[0].power * ((1 - key) * .78f * sat(n.dot(soft[0].dir) * .97f + .06f)) -
            soft[1].power * ((1 - rim) * .78f * sat(n.dot(soft[1].dir) * .97f + .06f));
  V diff = (b * (1 - mat.metal) * light) * (.09f + .91f * ambient);
  V spec = envSpec(R, rough) * F * (.07f + .93f * ambient) * (.58f + .42f * key);
  if (m == lcd || m == plate + 2) {
    float tx = R.x + R.z * .56f + .00095f * (p.x + p.z * .46f) + ts * .38f;
    float silk = smooth(2.9f * (tx + .42f)) * smooth(6.7f * (.14f - tx));
    spec += V(.48, .74, .84) * (silk * (m == lcd ? .18f : .055f));
  }
  if (m == lcd) diff += V(.017, .028, .023);
  return diff + spec + V(.004, .0065, .011) * ambient;
}
V studio(V d) {
  float cy = d.z + .08, cx = d.x - d.y * .2f;
  float g = expf(-sq(cy * 3.1f) - sq((cx - .19) * 1.8f));
  float n = noise(cx * 12 + 161, cy * 4 + 77);
  float lines = sq(sat(.56f + .54f * cosf(28 * cx))) * .57f + .31f * noise(cx * 37 + 5, 3);
  float stripe = sq(sat(.12f + .82f * cosf(cx * 23 + 1.4f))) * (.33f + noise(cx * 22, 29));
  V color = V(.003, .008, .019) +
            V(.032, .118, .209) * (g * (.32 + .51 * n + .34 * lines + .38 * stripe)) +
            V(.073, .035, .017) * (expf(-sq((cx + .28f) * 7) - sq(cy * 6)));
  // Defocused distant lamps behind the display floor. Project directions instead of screen
  // coordinates.
  float tx = 2.92f + 5.25f * d.x, ty = 6 + 8.1f * d.z;
  float x = floorf(tx), y = floorf(ty);
  float seed = noise(x + 334, y + 87);
  float vx = tx - x - .24f - .52f * noise(x + 31, y + 71),
        vy = ty - y - .23f - .54f * noise(x + 22, y + 1);
  float a = seed > .75f ? .108 : .072;
  float b = sq(vx) + sq(vy * .65f);
  float glow = smooth((a * a - b) * 110.f) * .6f + expf(-b * 33) * .14f;
  color += mix(V(.082, .27, .39), V(.93, .39, .077), smooth(seed * 9 - 5.6f)) *
           (glow * sq(seed) * .35f * smooth(6 * (d.z + .19f)));
  color += V(.003, .022, .042) * stripe;
  return color;
}
Hit trace(V d) {
  float t = d.z < -.00001 ? -cam.z / d.z : 1e5;
  Hit h = cast(cam, d, t);
  if (h.m < 0 && t < 1e5) {
    h.pos = cam + d * t;
    h.n = Z;
    h.m = deck;
  }
  return h;
}
extern "C" int prepare(int model) {
  if (!engine) engine = rtcNewDevice("threads=4");
  if (scene) rtcReleaseScene(scene);
  scene = rtcNewScene(engine);
  points.clear();
  normals.clear();
  faces.clear();
  uv.clear();
  glows.clear();
  origin = 0;
  angle = 0;
  gen.seed(2315);
  plant = model == 0;
  controlStage = model >= 5;
  span = model == 6 || model == 7 ? 1.92f : 1;
  if (plant) {
    buildPlant();
    lights.construct();
  } else {
    for (int i = 0; i < 13; i++) labels[i].load("plate" + to_string(i) + ".rgb");
    buildProduct(model);
  }
  for (float& v : noiseTable) v = rng();
  auto geo = rtcNewGeometry(engine, RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(geo, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, points.data(), 0,
                             sizeof(V), points.size());
  rtcSetSharedGeometryBuffer(geo, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, faces.data(), 0,
                             sizeof(Face), faces.size());
  rtcCommitGeometry(geo);
  rtcAttachGeometry(scene, geo);
  rtcReleaseGeometry(geo);
  rtcCommitScene(scene);
  return faces.size();
}
struct Pixel {
  V rgb;
  float z;
};
struct Local {
  float d;
  V n, light;
};
V ray(float x, float y) {
  return (fwd + side * ((x - W * anchor) * scale) + up * ((H * .5f - y) * scale)).unit();
}
extern "C" int draw(int w, int h, float* params, Pixel* out, float* glow) {
  W = w;
  H = h;
  cam = {params[0], params[1], params[2]};
  fwd = (V(params[3], params[4], params[5]) - cam).unit();
  side = fwd.cross(Z).unit();
  up = side.cross(fwd);
  scale = params[6] / w;
  ts = params[7];
  style = params[8];
  anchor = params[9];
  setLights();
  int S = params[10], K = 4, L = (W + K - 1) / K + 1, M = (H + K - 1) / K + 1;
  vector<Local> samples(L * M);
  if (!plant) {
#pragma omp parallel for schedule(dynamic, 4)
    for (int y = 0; y < M; y++)
      for (int x = 0; x < L; x++) {
        V d = ray(x * K, y * K);
        Hit h = trace(d);
        Local& a = samples[x + y * L];
        a.d = h.t;
        a.n = h.n;
        if (h.m < 0 || (h.m == deck && h.t > 1400)) {
          a.light = 1;
          continue;
        }
        V t = basis(h.n), b = h.n.cross(t), p = h.pos + h.n * .036;
        int occ = 0, shadow = 0, rim = 0;
        const int ns = 16;
        for (int i = 0; i < ns; i++) {
          float la = (i + .5f) / ns, phi = i * 2.399963f;
          V u = t * cosf(phi) + b * sinf(phi);
          occ += blocked(p, h.n * sqrtf(1 - la) + u * sqrtf(la), i % 2 ? 70 : 18);
          if (i % 2 == 0) {
            Light l = soft[i % 4 == 0 ? 0 : 1];
            V toward = l.dir + l.dx * (l.w * cosf(phi) * .81) + l.dy * (l.h * sinf(phi) * .81);
            if (toward.dot(h.n) > 0 && blocked(p, toward, 500)) {
              if (i % 4 == 0)
                shadow++;
              else
                rim++;
            }
          }
        }
        a.light = {1.f - occ / float(ns), 1.f - shadow * .245f, 1.f - rim * .245f};
      }
  }
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < h; y++)
    for (int x = 0; x < w; x++) {
      V c;
      float z = 1e6;
      for (int s = 0; s < S; s++) {
        float ox = S == 1 ? .5f : (s + .5f) / S, oy = S == 1   ? .5f
                                                      : S == 2 ? (s ? .22f : .78f)
                                                               : fmodf((s + .5) * .618f + .2f, 1.f);
        V d = ray(x + ox, y + oy);
        Hit hit = trace(d);
        float depth = hit.t * d.dot(fwd);
        z = min(z, depth);
        if (plant) {
          if (hit.m == deck) {
            V p = hit.pos;
            V r = (d - Z * (2 * d.z) +
                   V(.005f * (noise(p.x * .9, p.y * 10) - .5f), 0,
                     .014f * (noise(p.x * 1.8, p.y * 24) - .5f)))
                      .unit();
            Hit b = cast(p, r, 200);
            c += industrial(b, r) * .31 + V(.009, .021, .043);
          } else
            c += industrial(hit, d);
        } else if (hit.m == -1)
          c += studio(d);
        else {
          V li = .065f;
          float sum = .065f;
          if (hit.t < 1400 * span || hit.m != deck) {
            for (int j = max(0, y / K - 1); j <= min(M - 1, y / K + 2); j++)
              for (int i = max(0, x / K - 1); i <= min(L - 1, x / K + 2); i++) {
                Local q = samples[j * L + i];
                float t = sq(sat(q.n.dot(hit.n)));
                float v = sat(1.f - abs(q.d - hit.t) / max(5.f, .014f * hit.t));
                float a =
                    sq(sat(1 - (sq(i * K - (x + .5f)) + sq(j * K - (y + .5f))) / 105.f)) * t * v;
                sum += a;
                li += q.light * a;
              }
          }
          li = li / sum;
          V surf = coating(hit, d, li.x * li.x, li.y, li.z);
          if (hit.m == deck) {
            V r = {d.x, d.y, -d.z}, p = hit.pos;
            float f = 1 - sat((hit.t - 700 * span) / (1400 * span));
            if (f > 0) {
              Hit rr = cast(p, r, 600);
              if (rr.m >= 0)
                surf += coating(rr, r, .53, .87, 1) *
                        ((controlStage ? .275f : .13f) * expf(-rr.t * .007f) * f * li.x);
            }
            if (controlStage) surf = surf * .65f;
            surf =
                mix(surf, studio(d),
                    sat(controlStage ? (hit.t - 450 * span) / (840 * span) : (hit.t - 400) / 690));
          }
          c += surf;
        }
      }
      out[y * W + x] = {c / float(S), z};
    }
  int count = 0;
  for (auto& g : glows) {
    V v = g.p - cam;
    float z = v.dot(fwd);
    if (z <= 0) continue;
    float x = W * anchor + v.dot(side) / (z * scale), y = H * .5f - v.dot(up) / (z * scale);
    if (x < 0 || x >= w || y < 0 || y >= h || count >= 16000) continue;
    if (blocked(cam, v.unit(), v.len() - .38f)) continue;
    *glow++ = x;
    *glow++ = y;
    *glow++ = g.r / (z * scale);
    *glow++ = g.c.x;
    *glow++ = g.c.y;
    *glow++ = g.c.z;
    count++;
  }
  return count;
}
