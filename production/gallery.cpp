// Use the renderer itself to extract geometry and the linear material palette.
#include "camera.cpp"

template<class T> void dump(ofstream& f, const vector<T>& data) {
  f.write((const char*)data.data(), sizeof(T) * data.size());
}
int main(int argc, char** argv) {
  if (argc != 2 || !ifstream("ball.bin")) return 1;
  for (int id = 1; id <= 6; id++) {
    prepare(id);
    ofstream f(string(argv[1]) + "/" + to_string(id) + ".mesh", ios::binary);
    uint32_t header[] = {(uint32_t)points.size(), (uint32_t)faces.size(),
                         (uint32_t)size(materials)};
    f.write((const char*)header, sizeof(header));
    dump(f, points);
    dump(f, normals);
    dump(f, uv);
    dump(f, faces);
    f.write((const char*)materials, sizeof(materials));
    cout << id << " " << points.size() << " vertices " << faces.size() << " faces" << endl;
    if (!f) return 1;
  }
}
