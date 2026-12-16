// Fictional process plant. Metres. Repeated open frames, racks, jacket seams and access platforms.
mt19937 gen(2315);
float rng(float a = 0, float b = 1) { return lerp(a, b, (gen() >> 8) * (1.f / 16777216)); }
struct Glow {
  V p, c;
  float r;
};
vector<Glow> glows;
void practical(V p, float size = .10, bool warm = true) {
  glows.push_back({p, warm ? V(1, .42, .125) : V(.41, .78, 1), size});
  box(warm ? sodium : lamp, p, {size * 2.7f, size, size});
}
void linepipe(int m, V a, V b, float r, int n = 14) {
  V k = (b - a).unit(), u = basis(k), v = k.cross(u);
  for (int i = 0; i <= n; i++) {
    V N = u * cosf(tau * i / n) + v * sinf(tau * i / n);
    int j = point(a + N * r, N);
    point(b + N * r, N);
    if (i) quad(j - 2, j, j + 1, j - 1, m);
  }
}
void elbow(int m, V start, V d1, V d2, float R, float r) {
  V p = start + d2 * R, k = d1.cross(d2);
  for (int i = 0; i <= 16; i++) {
    float t = i * pi / 32;
    V u = d1 * sinf(t) - d2 * cosf(t);
    for (int j = 0; j <= 16; j++) {
      float f = j * tau / 16;
      V n = u * cosf(f) + k * sinf(f);
      int b = point(p + u * R + n * r, n);
      if (i && j) quad(b - 18, b - 17, b, b - 1, m);
    }
  }
}
void tower(float x, float y, float h, float r) {
  V o{x, y, 0};
  turn(metal, o, Z,
       {{0, r},
        {h, r},
        {h + .36f * r, .94f * r},
        {h + .66f * r, .72f * r},
        {h + .8f * r, .4f * r},
        {h + .84f * r, 0}},
       48);
  for (float z = .55; z < h; z += 1.1) cyl(iron, o, Z, z, z + .034, r + .013, 0, 24);
  for (int j = 0; j < 20; j++) {
    float a = rng(0, tau), t = rng(.033, .14);
    V u = rot(X, a), c = o + u * (r + t + .055);
    float high = h * rng(.55, 1.022);
    linepipe(j % 2 ? steel2 : brightSteel, c, c + Z * high, t, 10);
    linepipe(iron, c + Z * high, o + Z * high, t);
    for (float z = .45; z < high; z += 3) cyl(iron, c, Z, z, z + .12, t * 1.25, 0, 10);
  }
  for (float z = h + .3; z > 1; z -= rng(3.1, 5.5)) {
    float rr = r + .87;
    turn(iron, o, Z, {{z - .21f, r}, {z - .21f, rr}, {z, rr}, {z, r}}, 36);
    for (float zh : {z + .52f, z + 1.01f}) turn(safety, o, Z, {{zh, rr}, {zh + .043f, rr}}, 44);
    for (int i = 0; i < 14; i++) {
      V p = o + rot(X, tau * i / 14) * rr + Z * z;
      box(iron, p + Z * .5, {.04, .04, 1});
      linepipe(iron, p - Z * .16, p - rot(X, tau * i / 14) * .92 - Z * .97, .043, 5);
      if (i % 5 == 1) practical(p - Z * .22, .102, rng() > .12);
    }
  }
  for (int j = 0; j < 7; j++) {
    float a = rng(0, tau), t = rng(.073, .21);
    V u = rot(X, a), c = o + u * (r + t + 1);
    float high = h * rng(.46, .961);
    linepipe(brightSteel, c, c + Z * high, t, 12);
    elbow(metal, c + Z * high, Z, -u, .42, t);
    linepipe(iron, c + Z * (high + .42) - u * .42, o + Z * (high + .42), t);
    for (float z = .45; z < high; z += 2.35)
      linepipe(iron, c + Z * z, c + Z * (z + .10), t * 1.26, 9);
  }
  V d = o - Y * (r + .52) + X * .52;
  for (float x : {-.26f, .26f}) box(iron, d + X * x + Z * h * .5, {.067, .071, h + 1.6f});
  for (float z = .31; z < h + .7; z += .28) box(steel2, d + Z * z, {.6, .04, .05});
  for (float z = .9; z < h; z += .95) turn(iron, d, Z, {{z, .412}, {z + .043f, .412}}, 16);
  for (int i = 0; i < 4; i++) {
    V p = d + rot(X, pi * i / 4) * -.41;
    box(iron, p + Z * h * .5, {.03, .03, h});
  }
  cyl(metal, o, Z, h, h + 1.5, r * .155, 0, 16);
  practical(o + Z * (h + 1.55), .072, true);
}
void rack(V o, int count, int levels, bool along = false) {
  V a = along ? Y : X, b = along ? -X : Y;
  float len = count * 5;
  for (int i = 0; i <= count; i++)
    for (int j : {0, 1}) {
      V f = o + a * (i * 5) + b * (4 * j);
      float H = levels * 3;
      box(iron, f + Z * H * .5, {.235, .235, H});
      box(metal, f + Z * .34, {.47, .47, .68});
      for (int k = 1; k <= levels; k++) {
        V p = f + Z * (k * 3.f);
        if (!j) box(iron, p + b * 2, along ? V(4, .21, .33) : V(.21, 4, .33));
        if (i < count) {
          box(iron, p + a * 2.5, along ? V(.18, 5, .235) : V(5, .18, .235));
          linepipe(iron, p - Z * .77, p + a * .92, .082, 6);
          linepipe(iron, p + a * 5 - Z * .77, p + a * 4.08, .082, 6);
          if ((i + k) % 3 == 0) linepipe(iron, p - Z * 3, p + a * 5, .07, 6);
          if (k == levels) {
            for (float z : {.63f, 1.06f}) linepipe(safety, p + Z * z, p + a * 5 + Z * z, .031, 6);
            for (int l = 0; l < 4; l++) box(safety, p + a * (l * 1.25) + Z * .5, {.04, .04, 1.1});
          }
          if (rng() < .72) practical(p + a * rng(.3, 4.7) - Z * .245, rng(.075, .17), rng() > .17);
        }
      }
    }
  for (int level = 1; level <= levels; level++) {
    for (int i = 0; i < 6; i++) {
      float r = rng(.08, .27);
      V p = o + b * (.36 + i * .645) + Z * (level * 3 + .16 + r);
      int m = i % 3 == 0 ? brightSteel : metal;
      linepipe(m, p, p + a * len, r);
      if (along) {
        elbow(m, p, -a, -Z, .56, r);
        linepipe(m, p - a * .56 - Z * .56, p - a * .56 - Z * (level * 3 + .16 + r), r);
      }
      for (float w = rng(.2, 2); w < len; w += rng(1.6, 4.9))
        linepipe(iron, p + a * w, p + a * (w + .065), r + .028, 10);
    }
  }
}
void buildPlant() {
  for (int i = 0; i < 38; i++) tower(rng(-91, 89), rng(49, 92), rng(11, 41), rng(.65, 1.73));
  for (int i = 0; i < 9; i++) tower(-32 + i * 9, rng(20, 32), rng(16, 30), rng(.76, 1.64));
  for (int i = 0; i < 6; i++) rack({-70.f, i * 9 + 15.f, 0}, 28, 2 + i % 4);
  for (int i = 0; i < 9; i++) {
    V p = {-52 + i * 7.f, 8 + rng(0, 7), 0};
    float h = rng(6, 11);
    cyl(metal, p, Z, 0, h, 3.1, .22, 52);
    for (float z = 1; z < h; z += 1.1) cyl(iron, p, Z, z, z + .042, 3.123, 0, 48);
    for (int j = 0; j < 24; j++)
      box(iron, p + rot(X, j * pi / 12) * 3.f + Z * (h + .4), {.05, .05, 1});
    turn(safety, p, Z, {{h + .85f, 3.01}, {h + .91f, 3.01}}, 36);
    practical(p - Y * 3.1 + Z * h, .14);
  }
  tower(15, 1, 29, 1.62);
  tower(21.3, 4, 24, 1.26);
  tower(6.6, 5, 21, .98);
  tower(29, 8, 33, 1.77);
  tower(-6, 13, 16, .91);
  rack({-17, -5, 0}, 13, 2);
  rack({-35, 3, 0}, 15, 3);
  rack({18, -22, 0}, 9, 3, true);
  rack({26, -19, 0}, 8, 4, true);
  for (int i = 0; i < 7; i++) {
    float x = 17 + i * .98, r = .28 + .035 * (i % 3), R = 1.2;
    V a{x, -28 + float(i), 0};
    float h = 11.6 + .62 * i;
    linepipe(brightSteel, a, a + Z * h, r, 28);
    elbow(brightSteel, a + Z * h, Z, Y, R, r);
    V top = a + Y * R + Z * (h + R);
    linepipe(brightSteel, top, top + Y * 31, r, 24);
    for (float z = 1; z < h; z += 1.21) linepipe(iron, a + Z * z, a + Z * (z + .05), r + .019);
    for (int j = 0; j < 12; j++)
      linepipe(iron, top + Y * (j * 2.7), top + Y * (j * 2.7 + .07), r + .02);
    for (float z : {2.2f, 2.4f, 7.3f, 7.5f}) cyl(steel2, a, Z, z, z + .155, r + .118, .016, 24);
  }
  for (int i = 0; i < 36; i++) {
    V o{-20 + i * 1.38f, -4.f + rng(-.32, 2.4), 0};
    float high = rng(2.6, 6), r = rng(.056, .2);
    linepipe(metal, o, o + Z * high, r, 12);
    elbow(metal, o + Z * high, Z, Y, .4, r);
    linepipe(metal, o + Z * (high + .4) + Y * .4, o + Z * (high + .4) + Y * 4, r);
    for (float z : {1.23f, 1.36f, 2.44f})
      linepipe(iron, o + Z * z, o + Z * (z + .108), r + .065, 12);
  }
  for (int i = 0; i < 5; i++) {
    V o{-30, -24.f - i * .7f, 1.25f - i * .09f};
    linepipe(metal, o, o + X * 61, .265, 22);
    for (int j = 0; j < 40; j++) linepipe(iron, o + X * (j * 1.5), o + X * (j * 1.5 + .044), .279);
  }
  for (int i = 0; i < 10; i++) {
    V p{-27 + 6.6f * i, -21, 0};
    linepipe(iron, p, p + Z * 5.7, .056);
    practical(p + Z * 5.71, .145, i % 2);
  }
}
