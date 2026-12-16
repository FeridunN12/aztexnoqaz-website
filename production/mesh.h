// Millimetres, Z up. Profiles are written (height, radius).
#include <embree4/rtcore.h>
#include <bits/stdc++.h>
#include <omp.h>
using namespace std;
constexpr float pi = M_PI, tau = 2 * pi;
struct V {
  float x, y, z;
  constexpr V(float v = 0) : x(v), y(v), z(v) {}
  constexpr V(float a, float b, float c) : x(a), y(b), z(c) {}
  V operator+(V v) const { return {x + v.x, y + v.y, z + v.z}; }
  V operator-(V v) const { return {x - v.x, y - v.y, z - v.z}; }
  V operator-() const { return {-x, -y, -z}; }
  V operator*(V v) const { return {x * v.x, y * v.y, z * v.z}; }
  V operator*(float v) const { return {x * v, y * v, z * v}; }
  V operator/(float v) const { return *this * (1.f / v); }
  void operator+=(V v) { *this = *this + v; }
  float dot(V v) const { return x * v.x + y * v.y + z * v.z; }
  V cross(V v) const { return {y * v.z - z * v.y, z * v.x - x * v.z, x * v.y - y * v.x}; }
  float len() const { return sqrtf(dot(*this)); }
  V unit() const { return *this / sqrtf(max(1.e-25f, dot(*this))); }
};
const V X(1, 0, 0), Y(0, 1, 0), Z(0, 0, 1);
float sq(float t) { return t * t; }
float sat(float t) { return max(0.f, min(1.f, t)); }
float lerp(float a, float b, float u) { return a + (b - a) * u; }
V mix(V a, V b, float u) { return a + (b - a) * u; }
float smooth(float x) {
  x = sat(x);
  return x * x * (3 - 2 * x);
}
float radians(float a) { return a * (pi / 180); }
V rot(V v, float a) { return {v.x * cosf(a) - v.y * sinf(a), v.x * sinf(a) + v.y * cosf(a), v.z}; }
struct Face {
  int a, b, c, m;
};
struct UV {
  float u = 0, v = 0;
};
enum Mat {
  paint = 0,
  alloy,
  steel,
  brass,
  dullgold,
  red,
  rubber,
  graphite,
  hole,
  ivory,
  enamel,
  black,
  lcd,
  blue,
  chrome,
  grip,
  softgrey,
  blacksteel,
  yellow,
  deck,
  metal,
  brightSteel,
  iron,
  lamp,
  sodium,
  copper,
  safety,
  steel2,
  seal,
  nickel,
  plate = 40
};
vector<V> points, normals;
vector<Face> faces;
vector<UV> uv;
V origin = 0;
float angle = 0;
int point(V p, V n, UV t = {}) {
  points.push_back(origin + rot(p, angle));
  normals.push_back(rot(n, angle));
  uv.push_back(t);
  return (int)points.size() - 1;
}
void quad(int a, int b, int c, int d, int m) {
  faces.push_back({a, b, c, m});
  faces.push_back({a, c, d, m});
}
void panel(int m, V center, V dx, V dy) {
  int i = point(center - dx * .5 + dy * .5, -Y, {0, 0});
  point(center + dx * .5 + dy * .5, -Y, {1, 0});
  point(center + dx * .5 - dy * .5, -Y, {1, 1});
  point(center - dx * .5 - dy * .5, -Y, {0, 1});
  quad(i, i + 1, i + 2, i + 3, plate + m);
}
V basis(V k) { return abs(k.y) > .99 ? X : Y.cross(k).unit(); }
using Profile = vector<pair<float, float>>;
void turn(int m, V o, V axis, Profile path, int steps = 96, float phase = 0) {
  V u = basis(axis), v = axis.cross(u);
  vector<V> circle;
  circle.reserve(steps + 1);
  for (int i = 0; i <= steps; i++) {
    float a = phase + tau * (i % steps) / steps;
    circle.push_back(u * cosf(a) + v * sinf(a));
  }
  for (int k = 1; k < path.size(); k++) {
    auto [z0, r0] = path[k - 1];
    auto [z1, r1] = path[k];
    if (z1 == z0 && r1 == r0) continue;
    V p0 = o + axis * z0, p1 = o + axis * z1;
    V nn = V(z1 - z0, r0 - r1, 0).unit();
    if (steps <= 12) {
      for (int i = 0; i < steps; i++) {
        V a = circle[i], b = circle[i + 1], n = (a + b).unit() * nn.x + axis * nn.y;
        int j = point(p0 + a * r0, n);
        point(p0 + b * r0, n);
        point(p1 + b * r1, n);
        point(p1 + a * r1, n);
        quad(j, j + 1, j + 2, j + 3, m);
      }
    } else {
      for (int i = 0; i <= steps; i++) {
        V a = circle[i], n = a * nn.x + axis * nn.y;
        int j = point(p0 + a * r0, n);
        point(p1 + a * r1, n);
        if (i) quad(j - 2, j, j + 1, j - 1, m);
      }
    }
  }
}
void cyl(int m, V o, V k, float z0, float z1, float r, float e = 0, int n = 64, float ph = 0) {
  e = min({e, r * .9f, (z1 - z0) * .49f});
  turn(m, o, k, {{z0, 0}, {z0, r - e}, {z0 + e, r}, {z1 - e, r}, {z1, r - e}, {z1, 0}}, n, ph);
}
void rod(int m, V a, V b, float r, int n = 8) {
  cyl(m, a, (b - a).unit(), 0, (b - a).len(), r, 0, n);
}
void box(int m, V p, V size, V k = Z, float twist = 0) {
  V u = basis(k), v = k.cross(u);
  V axes[] = {u * cosf(twist) + v * sinf(twist), v * cosf(twist) - u * sinf(twist), k};
  float ax[] = {size.x * .5f, size.y * .5f, size.z * .5f};
  for (int a = 0; a < 3; a++)
    for (int sg : {-1, 1}) {
      int b = (a + 1) % 3, c = (a + 2) % 3;
      V n = axes[a] * sg, q = p + n * ax[a], r = axes[b] * ax[b], s = axes[c] * ax[c];
      int j = point(q - r - s, n);
      point(q + r - s, n);
      point(q + r + s, n);
      point(q - r + s, n);
      quad(j, j + 1, j + 2, j + 3, m);
    }
}
// Extrusion of a filleted section. Corners and rim bevels have analytic normals.
void roundbox(int m, V p, float w, float h, float thick, float rad, float bevel = .4, V k = -Y,
              float ph = 0, int segments = 9) {
  V u = basis(k), v = k.cross(u), ex = u * cosf(ph) + v * sinf(ph),
    ey = v * cosf(ph) - u * sinf(ph);
  float a = w * .5 - rad, b = h * .5 - rad, d = thick * .5, e = min({rad * .99f, bevel, d * .99f});
  for (int j = 0; j < 4; j++) {
    float t = j * pi / 2;
    for (int l = 0; l <= segments; l++) {
      auto pt = [&](int side, int index) {
        float f = (side + index / (float)segments) * pi * .5;
        return pair<V, V>(p + ex * (((side + 1) % 4 < 2) ? a : -a) + ey * ((side % 4 < 2) ? b : -b),
                          ex * cosf(f) + ey * sinf(f));
      };
      auto [o1, n1] = pt(j, l);
      auto [o2, n2] = pt(j + (l == segments), (l == segments) ? 0 : l + 1);
      V s1 = o1 + n1 * rad, s2 = o2 + n2 * rad;
      int t0 = point(s1 - k * (d - e), n1);
      point(s2 - k * (d - e), n2);
      point(s2 + k * (d - e), n2);
      point(s1 + k * (d - e), n1);
      quad(t0, t0 + 1, t0 + 2, t0 + 3, m);
      for (int sg : {-1, 1}) {
        V z = k * sg, f1 = s1 - n1 * e + z * (d - e), f2 = s2 - n2 * e + z * (d - e);
        if (e > 0)
          for (int r = 0; r <= 4; r++) {
            float an = pi * r / 8;
            V x = n1 * cosf(an) + z * sinf(an), y = n2 * cosf(an) + z * sinf(an);
            int i = point(f1 + x * e, x);
            point(f2 + y * e, y);
            if (r) quad(i - 2, i - 1, i + 1, i, m);
          }
        int t = point(f1 + z * e, z);
        point(f2 + z * e, z);
        point(p + z * d, z);
        faces.push_back({t, t + 1, t + 2, m});
      }
    }
  }
}
void bolt(V p, V axis, float s, int mat = steel, bool hex = false) {
  cyl(steel, p, axis, -s * .13, s * .085, s * 1.04, s * .03, 48);
  turn(mat, p, axis,
       {{s * .08f, s * .9f},
        {s * .15f, s},
        {s * .53f, s},
        {s * .67f, s * .89f},
        {s * .72f, s * .7f},
        {s * .72f, s * .43f}},
       48);
  turn(blacksteel, p, axis, {{s * .72f, s * .45f}, {s * .72f, 0}}, 42);
  if (hex)
    cyl(hole, p, axis, s * .71, s * .73, s * .426, 0, 6);
  else
    for (int i : {0, 1})
      box(hole, p + axis * (s * .73), {s * 1.31f, s * .21f, s * .04f}, axis, pi * i / 2 + .24);
}
void tap(int m, V o, V k, float a, float b, float r, float pitch, float depth) {
  // Helical pitch with blended lead-in, rather than stacked rings.
  V u = basis(k), v = k.cross(u);
  int N = 128, steps = int((b - a) / pitch * N);
  for (int i = 0; i <= steps; i++) {
    float t = i / float(N), phi = t * tau;
    float z = a + t * pitch;
    V n = u * cosf(phi) + v * sinf(phi);
    float fade = min(1.f, min(t * 2, (steps - i) / float(N) * 2));
    float inner = r - depth;
    for (int j = 0; j < 4; j++) {
      float w[] = {0, .42, .55, 1};
      V face = n + k * (j == 1 ? -.61f : j == 2 ? .61f : 0);
      int f =
          point(o + k * (z + w[j] * pitch) + n * (inner + ((j == 1 || j == 2) ? depth * fade : 0)),
                face.unit());
      if (i && j) quad(f - 5, f - 4, f, f - 1, m);
    }
  }
}
