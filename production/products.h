// Exterior studies. Principal proportions from product elevations, smaller details from the profile
// photos. Product tags intentionally omit operational and regulatory data.
void erg() {
  V o{0, 0, 0}, b{0, 0, 79}, f{0, 0, 56};
  cyl(dullgold, o, Z, .2, 2.4, 29.3, .57, 128);
  cyl(brass, o, Z, 1.3, 20, 30.23, .99, 8, pi / 8);
  cyl(dullgold, o, Z, 18.3, 42.7, 23.54, .56, 120);
  turn(paint, o, Z, {{32, 23.91}, {34, 25}, {93, 28.5}, {109, 30.4}, {122, 42}, {127, 44}}, 144);
  // Cross-body and rear closure
  turn(paint, b, X,
       {{-43, 0},
        {-43, 24.7},
        {-41, 25.64},
        {-39, 25.7},
        {-38.4, 25.1},
        {-36, 26.1},
        {-32, 26.14},
        {-31, 25},
        {22, 25.35},
        {29, 27},
        {34, 30}},
       128);
  cyl(alloy, b, -X, 42.1, 43.6, 24, .46, 100);
  cyl(steel, b, -X, 43.4, 50, 21, 1.25, 8, pi / 8);
  for (int j = 0; j < 12; j++) {
    float a = tau * j / 12;
    V n = {0, cosf(a), sinf(a)};
    roundbox(paint, b + n * 25 + X * 15, 5, 7, 33, 1.6, .65, X, a);
  }
  roundbox(paint, b + X * 33, 57, 59, 7, 9, 1.3, X);
  roundbox(softgrey, b + X * 36.6, 55, 58, .64, 9, .18, X);
  roundbox(paint, b + X * 39.4, 57, 59, 5.1, 9, 1, X);
  for (int j : {-1, 1})
    for (int i : {-1, 1}) {
      V p = b + V(40, 22 * i, 23 * j);
      cyl(paint, p, -X, -2.16, 11, 7.8, .85);
      bolt(p + X * 2.15, X, 3.54);
    }
  turn(paint, b, X,
       {{41, 28.5},
        {42.5, 28.3},
        {43.5, 27.6},
        {44.5, 24.9},
        {47.2, 23.1},
        {50.3, 21},
        {106, 19.65},
        {108, 19.2},
        {108.2, 0}},
       132);
  cyl(rubber, b, X, 107.8, 109.2, 19.2, .22, 96);
  cyl(alloy, b, X, 109, 110.2, 19.8, .42, 128);
  for (int i : {-1, 1}) {
    V g = b + V(109, i * 12, i * 15);
    cyl(alloy, g, X, 0, 1.5, 2.11, .36);
    cyl(blacksteel, g, X, 1.45, 1.55, 1.13);
  }
  for (int i = 0; i < 8; i++) {
    float a = tau * i / 8;
    V n = {0, cosf(a), sinf(a)};
    roundbox(paint, b + n * 25 + X * 43.2, 5.2, 4.2, 5, 1.72, .88, X, a);
  }
  // Main union, inner facets, relief grooves
  roundbox(paint, {0, -12, 60}, 42, 48, 28, 12, 3);
  cyl(paint, f, -Y, 24, 33, 22.7, .87, 94);
  turn(dullgold, f, -Y, {{30, 20.17}, {31, 21.4}, {34, 21.4}, {35, 21.12}, {36, 21.12}}, 128);
  turn(brass, f, -Y, {{33, 20.3}, {34.1, 22.8}, {42.85, 22.8}, {43.2, 21.8}}, 10, pi / 10);
  turn(brass, f, -Y,
       {{42.4, 21.54},
        {44.35, 22.1},
        {44.83, 22.3},
        {46.1, 22.3},
        {46.53, 21.85},
        {46.53, 19.45},
        {46, 18.66},
        {45.3, 18.53},
        {45.16, 17.1},
        {46.8, 16.9},
        {49.34, 16.39},
        {50, 16.23},
        {50, 15.2},
        {50.35, 15},
        {50.35, 12.42},
        {49.82, 11.8},
        {48.7, 11.74}},
       156);
  turn(brass, f, -Y, {{49, 12.17}, {37, 12}, {36.8, 11.78}}, 12, pi / 6);
  cyl(hole, f, -Y, 34, 37, 12.25, 0, 82);
  for (int j = 0; j < 4; j++)
    turn(dullgold, f, -Y,
         {{46.493f, 19.7f + .54f * j}, {46.55f, 19.81f + .54f * j}, {46.51f, 20.07f + .54f * j}},
         152);
  for (int j = 0; j < 3; j++)
    turn(brass, f, -Y,
         {{47.47f + .58f * j, 16.9f - .11f * j}, {47.56f + .58f * j, 16.84f - .11f * j}}, 156);
  turn(blacksteel, f, -Y, {{45.86, 17.3}, {45.9, 18.43}}, 112);
  for (int i = 0; i < 8; i++) {
    float a = pi * .25 * i;
    V n = rot(X, a);
    box(paint, {n.x * 27, n.y * 27, 94}, {9, 2.8, 61}, Z, a);
  }
  V outlet = {0, 32, 94};
  cyl(paint, outlet, X, 0, 47, 9.3, .72);
  cyl(brass, outlet, X, 46.6, 47.5, 6.53, .39);
  cyl(blacksteel, outlet, X, 47.4, 47.56, 4.04);
  // 8-seat diaphragm cover, cap, ribbing and red breather
  cyl(paint, o, Z, 121, 128, 56.0, 1.3, 8, pi / 8);
  cyl(softgrey, o, Z, 127.6, 128.8, 54.54, .2, 8, pi / 8);
  cyl(paint, o, Z, 128.6, 139.4, 56.34, 1.35, 8, pi / 8);
  turn(paint, o, Z,
       {{139, 41.5},
        {140.15, 40.5},
        {142.4, 40.4},
        {143.3, 39.6},
        {145, 25},
        {146, 23.42},
        {148.2, 22.63},
        {184.5, 21.28},
        {185.6, 20.56},
        {189.8, 20.4},
        {190, 0}},
       144);
  for (int j = 0; j < 8; j++) {
    float a = tau * j / 8;
    V p = rot(X, a) * 47.4;
    cyl(paint, p, Z, 122, 139.5, 5.6, .74, 44);
    cyl(softgrey, p, Z, 139.49, 139.66, 5.27, .065, 42);
    cyl(blacksteel, p, Z, 139.59, 139.7, 4.41, 0, 42);
    bolt(p + Z * 138.3, Z, 3.18, alloy, true);
    cyl(paint, p, Z, 119, 124, 5.7, .32, 6);
    roundbox(paint, rot(X, a + pi / 8) * 41 + Z * 140.4, 14, 2.8, 3.4, 1.3, .77, Z, a + pi / 8);
    roundbox(paint, rot(X, a + pi / 8) * 22 + Z * 146.25, 9, 4.8, 8.5, 2.39, 2.3, Z, a + pi / 8);
    cyl(paint, p * .675, Z, 143.5, 145.5, 3.2, .57, 6, pi / 6);
  }
  cyl(blacksteel, o, Z, 189.88, 191.03, 20.38, .36, 132);
  cyl(nickel, o, Z, 190.45, 192.34, 21.23, .45, 132);
  V q = {0, 33, 0};
  cyl(paint, q, Z, 140, 159, 6.3, .46);
  cyl(red, q, Z, 157.7, 164, 7.8, .95, 82);
}
void natek() {
  // Model proportions measured against the AG4TC front view, in its own display scene
  roundbox(enamel, {0, 0, 55}, 210, 145, 110, 24, 10.4, Z, 0, 14);
  roundbox(enamel, {0, 0, 169}, 208, 143, 114, 23, 11, Z, 0, 14);
  roundbox(enamel, {0, 0, 113.1}, 221, 154, 11.3, 25, 4.95, Z, 0, 13);
  roundbox(steel, {0, 0, 111.2}, 226, 158, 4.8, 25, 2.1, Z, 0, 14);
  roundbox(softgrey, {0, 0, 108.7}, 219, 154, .98, 25, .4, Z);
  for (int j : {-1, 1}) {
    V p = {64.f * j, 0, 0};
    turn(dullgold, p, Z,
         {{220, 25},
          {225.8, 25},
          {226.5, 23},
          {227, 22.2},
          {228.6, 22.1},
          {229, 21.5},
          {242.6, 21.5},
          {243.1, 20.78},
          {243.1, 16.3},
          {242.24, 15.46},
          {223, 15.46}},
         128);
    cyl(blacksteel, p, Z, 226, 226.25, 15.56);
    tap(brass, p, Z, 229.65, 241.f, 22.86, 2.22, 1.36);
    turn(brass, p, Z, {{242.4, 22.53}, {243.22, 21.8}, {243.22, 16.7}, {242.7, 16.11}}, 144);
  }
  roundbox(ivory, {-29, -73, 166}, 128, 89, 29, 12, 4);
  roundbox(ivory, {-41, -87, 166}, 109, 85, 11, 11, 3.8);
  for (int j : {-1, 1}) cyl(softgrey, {22, -87.5f, 166.f + j * 31}, -Y, -.4, .09, 6.11, .16);
  roundbox(ivory, {36, -79.2, 166}, 15, 31, 16, 6.7, 1.4);
  for (int i = -1; i <= 1; i++)
    cyl(i ? blacksteel : graphite, {36, -87.2, 166.f + i * 9}, -Y, -.45, .31, i ? 2.45 : 3.47, .27,
        44);
  roundbox(nickel, {-41, -92.7, 166}, 102.3, 75.2, 3.1, 7.36, 1.44);
  roundbox(softgrey, {-41, -94.5, 166}, 99, 70, 1.2, 3.14, .55);
  panel(2, {-41, -95.31, 166}, X * 97, Z * 68);
  // Opaque index shields. No fabricated reading.
  roundbox(blacksteel, {-44, -95.37, 166}, 81, 12.1, .58, .82, .22);
  for (int i = 0; i < 8; i++) {
    V p = {-79.f + i * 9.98f, -95.71, 166};
    roundbox(i < 5 ? black : red, p, 9.64, 10.93, .44, .54, .2);
    for (int j : {-1, 1}) box(graphite, p + V(0, -.243f, j * 5.11f), {9.64, .031, .31});
  }
}
void gland(V o, bool light = false) {
  int m = light ? steel : blacksteel;
  cyl(black, o, Z, 0, 3.71, 6.11, .5, 48);
  cyl(m, o, Z, 3, 5.1, 7.3, .51);
  cyl(m, o, Z, 5, 12.4, 8.75, .71, 6, pi / 6);
  cyl(m, o, Z, 12.2, 16, 6.98, .17, 64);
  cyl(m, o, Z, 15.43, 19, 8.62, .35, 6, pi / 6);
  cyl(rubber, o, Z, 18.75, 22, 6.58, .26);
  for (float z : {5.f, 12.4f, 14.f}) cyl(steel, o, Z, z, z + .43, 7.2, .09, 48);
}
void plum() {
  roundbox(ivory, {0, 9, 108.5}, 191, 178, 54, 10, 3.2);
  roundbox(softgrey, {0, -17.8, 108.5}, 191, 178, 1.27, 10, .4);
  roundbox(ivory, {0, -29.85, 108.5}, 191, 178, 22.34, 10, 3.4);
  for (int i : {-1, 1}) {
    for (int j : {-1, 1}) {
      V p = {i * 85.7f, -41, 108.5f + j * 76.5f};
      cyl(graphite, p, -Y, -.91, .176, 4.62, .23);
      bolt(p + Y * 1.6, -Y, 3.33, steel, true);
    }
    V p = {-95, -17.7f, 108.5f + i * 47.f};
    roundbox(ivory, p, 13, 31, 15, 2.7, .98);
    cyl(steel, p - X * 3, Z, -15.86, 15.86, 5.21, .66, 44);
    cyl(ivory, p - X * 3, Z, -6.69, 6.69, 5.74, .56, 54);
    for (int j : {-1, 1}) cyl(steel, p - X * 3, Z, j * 15.3 - 1.42, j * 15.3 + 1.42, 5.44, .44, 48);
  }
  for (int i = 0; i < 5; i++) {
    gland({-56.f + i * 25.8f, -4, 0});
    gland({-43.f + i * 25.8f, 16.6f, 0});
  }
  cyl(alloy, {95, 5, 77}, X, -1, 5, 8.3, .4, 6);
  cyl(red, {95, 5, 77}, X, 4, 8.8, 6.32, 1);
  roundbox(softgrey, {0, -41.24, 108.5}, 155, 170.8, .66, 2, .25);
  panel(0, {0, -41.63, 108.5}, X * 154, Z * 170);
  roundbox(rubber, {0, -41.73, 139.5}, 100, 64, 1.1, 2.12, .52);
  roundbox(graphite, {0, -42.25, 139.5}, 97.3, 61.8, .7, 1.8, .3);
  roundbox(lcd, {0, -42.68, 139.5}, 95.7, 60, .4, 1.25, .17);
  V opt = {-45, -42, 61.5};
  turn(nickel, opt, -Y, {{-.6, 9.9}, {.24, 10.05}, {1, 9.4}, {1.4, 8.1}, {1, 7.7}, {0, 7.6}}, 84);
  cyl(hole, opt, -Y, -.45, .15, 7.82, .14);
  V keys[] = {{-25, 0, 94}, {25, 0, 94}, {0, 0, 94}, {0, 0, 76}, {-12.5, 0, 85}, {12.5, 0, 85}};
  for (int j = 0; j < 6; j++) {
    V p = keys[j] - Y * 41.7;
    cyl(softgrey, p, -Y, -.065, .16, 6.65, .085);
    cyl(black, p, -Y, .1, .38, 6.27, .1);
    cyl(ivory, p, -Y, .21, 1, 5.85, .32);
    panel(4 + j, p - Y * 1.04, X * 8.15, Z * 7.26);
  }
}
void elster() {
  roundbox(softgrey, {0, 5, 100}, 220, 169, 102, 4.7, 2.8);
  roundbox(seal, {0, -46, 100}, 218.6, 166.4, 1.7, 3.62, .65);
  roundbox(ivory, {0, -51.2, 100}, 220, 169, 9.4, 4.1, 1.67);
  roundbox(blacksteel, {0, -56.2, 100}, 180, 161, .67, 2, .18);
  panel(1, {0, -56.68, 100}, X * 178, Z * 159);
  for (int j : {-1, 1}) {
    V q = {j * 99.65f, -57, 100};
    roundbox(softgrey, q, 17.4, 160, 1.23, 1, .46);
    roundbox(ivory, q - Y * .68, 16.5, 159, 1.64, .89, .53);
    for (int i = 0; i < 2; i++)
      roundbox(ivory, {110.f * j, 0, 60.f + i * 70}, 4.52, 20, 11, 1.2, .7);
  }
  V panel0 = {-20, -56.8, 121.5};
  roundbox(blue, panel0, 118.24, 64.68, .64, 2.42, .24);
  roundbox(lcd, panel0 - Y * .47, 115.76, 62.12, .47, 1.47, .22);
  V opt = {-59, -57, 62.5};
  roundbox(blue, opt, 37, 37, 2, 7, .8);
  cyl(nickel, opt, -Y, 1, 3.8, 14.18, .52, 96);
  cyl(ivory, opt, -Y, 3.76, 5.8, 13.93, .64, 96);
  cyl(seal, opt, -Y, 5.74, 7.28, 7.19, .47, 82);
  V p = {18, -57, 62.5};
  roundbox(softgrey, p, 40.5, 40.5, .72, 3.5, .32);
  roundbox(ivory, p - Y * .54, 39.7, 39.7, 1.18, 3, .44);
  for (int j : {-1, 1}) {
    box(softgrey, p - Y * 1.143, {53, .57, .05}, -Y, j * pi / 4);
    V a = {-22, -57, 62.5f + j * 12.44f};
    roundbox(softgrey, a, 14.8, 14.6, .89, 2.34, .4);
    roundbox(ivory, a - Y * .69, 13.92, 13.68, .87, 2.22, .39);
    panel(j > 0 ? 12 : 10, a - Y * 1.19, X * 10, Z * 9);
  }
  for (int i = 0; i < 4; i++)
    panel(6 + i, p - Y * 1.24 + (i < 2 ? Z : X) * (i == 1 || i == 2 ? -13 : 13), X * 6.3, Z * 5.45);
  cyl(softgrey, p, -Y, .8, 1.53, 8.71, .24);
  cyl(ivory, p, -Y, 1.41, 2.42, 8.35, .39);
  panel(11, p - Y * 2.5, X * 12, Z * 9.85);
  for (int j : {-1, 1})
    for (int i = 0; i < 3; i++) gland({j * (31.f + 22 * i), -7, 0}, true);
  cyl(steel, {0, 5, 0}, Z, 7, 18, 8.9, .45, 6);
  cyl(steel, {-108, 5, 73}, -X, 0, 11, 9.35, .56, 6);
  cyl(nickel, {-108, 5, 73}, -X, 11, 21, 6.97, .45);
}
void egv() {
  // The four-bolt compact threaded EGV 1032 exterior, not the larger vertical flanged family.
  V o{0, 0, 0}, b{0, 0, 28};
  turn(alloy, b, X, {{-36, 21.4}, {-35, 22.5}, {34, 22.71}, {36, 23}}, 108);
  cyl(alloy, o, Z, 12, 56, 31.9, 1.8, 120);
  for (int j : {-1, 1}) {
    V k = X * j;
    turn(alloy, b, k, {{33.5, 23}, {36, 26.5}, {37, 29.3}, {54.5, 29.3}, {55, 28.6}, {55, 26.21}},
         8, pi / 8);
    turn(alloy, b, k,
         {{55, 26.21},
          {54.5, 25},
          {51.9, 24.3},
          {52, 23.3},
          {55, 22.87},
          {55, 20.78},
          {54.5, 20.35},
          {34, 20.35}},
         100);
    turn(blacksteel, b, k, {{53, 26.8}, {53, 23.25}}, 8, pi / 8);
    for (int i = 0; i < 8; i++) {
      float f = i * pi * .25;
      V n = {0, cosf(f), sinf(f)};
      box(alloy, b + k * 53.56 + n * 24.3, {2.22, 5.7, 2.1}, k, f);
    }
    tap(alloy, b, k, 35.6, 52.4, 20.48, 2.26, 1.18);
    cyl(hole, b, k, 32.4, 35.25, 21.67, 0, 92);
  }
  roundbox(alloy, {0, 0, 53.35}, 71, 70, 5.5, 8, 1, Z);
  roundbox(blacksteel, {0, 0, 56.04}, 70.4, 69.5, .51, 8, .21, Z);
  roundbox(alloy, {0, 0, 58.4}, 71, 70, 4.35, 8.1, .64, Z);
  for (int i : {-1, 1})
    for (int j : {-1, 1}) {
      V p = {26.9f * i, 26.4f * j, 60.57};
      roundbox(alloy, p - Z * 16.36, 17, 17, 22, 6.65, .86, Z);
      bolt(p, Z, 4.18, steel);
    }
  turn(alloy, o, Z,
       {{60.22, 26},
        {60.61, 25.9},
        {61, 25.25},
        {62, 25},
        {68, 24.63},
        {69.45, 24},
        {70.32, 22},
        {71, 9.3},
        {72.37, 7.53},
        {74, 7.45}},
       112);
  cyl(steel, o, Z, 73.75, 79.7, 7.6, .68, 92);
  roundbox(black, {0, 0, 91.6}, 33.2, 28.4, 26.7, 2.45, 1.73, Z);
  panel(3, {0, -14.32, 91.75}, X * 30, Z * 23);
  roundbox(rubber, {17.3, 0, 91.6}, 3, 24, 24.2, .92, .64, Z);
  roundbox(graphite, {26.45, 0, 91.74}, 16.6, 21, 21.64, 1.63, .69, Z);
  roundbox(black, {27, -10.65, 91.85}, 10, 14, .39, 1.1, .14);
  V q = {26.55, 0, 0};
  cyl(black, q, Z, 100, 111, 8.23, .47, 78);
  turn(grip, q, Z, {{110.7, 8.96}, {115.36, 8.96}, {116.11, 8.11}, {116.11, 5.76}, {110, 5.76}}, 10,
       pi / 10);
  cyl(hole, q, Z, 110.12, 111.1, 5.92);
  cyl(grip, o, Z, 104.7, 105.45, 8.62, .29);
  cyl(nickel, o, Z, 105.4, 106.34, 6.43, .2);
  turn(steel, o, Z,
       {{106, 4.23},
        {107, 4.23},
        {107.48, 1.58},
        {112, 1.58},
        {112, 2.11},
        {119, 2.65},
        {119.15, 3.11},
        {120.52, 3.11},
        {120.55, 0}},
       84);
}
void broen() {
  ifstream f("ball.bin", ios::binary);
  int nv, nt, j;
  while (f.read((char*)&nv, 4)) {
    f.read((char*)&nt, 4);
    f.read((char*)&j, 4);
    vector<V> ps(nv), ns(nv);
    f.read((char*)ps.data(), nv * 12);
    f.read((char*)ns.data(), nv * 12);
    int base = points.size();
    for (int i = 0; i < nv; i++) {
      V p = ps[i], n = ns[i];
      point({p.x * 100, -p.z * 100, p.y * 100 + 92.5f}, {n.x, -n.z, n.y});
    }
    for (int t = 0; t < nt; t++) {
      int a[3];
      f.read((char*)a, 12);
      faces.push_back({base + a[0], base + a[1], base + a[2],
                       j == 10 ? grip
                               : (j < 3              ? blacksteel
                                  : j == 5 || j == 4 ? alloy
                                                     : steel)});
    }
  }
}
void buildProduct(int n) {
  if (n == 1) erg();
  if (n == 2) natek();
  if (n == 3) plum();
  if (n == 4) elster();
  if (n == 5) {
    origin.z = -.91;
    egv();
  }
  if (n == 6) broen();
  if (n == 7) {
    origin = {-223, 47, 0};
    angle = radians(18);
    plum();
    origin = {227, 50, 0};
    angle = radians(-20);
    elster();
    origin = {-40, -60, 0};
    angle = radians(-14);
    erg();
  }
}
