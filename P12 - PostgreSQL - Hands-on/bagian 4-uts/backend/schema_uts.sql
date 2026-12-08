CREATE TABLE kategori (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(50) UNIQUE NOT NULL,
  deskripsi TEXT
);

CREATE TABLE item (
  id SERIAL PRIMARY KEY,
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
  judul VARCHAR(150) NOT NULL CHECK (LENGTH(TRIM(judul)) >= 3),
  kode_alat VARCHAR(20) UNIQUE NOT NULL CHECK (kode_alat ~ '^[0-9]+$'),
  jumlah INT NOT NULL CHECK (jumlah > 0),
  kondisi VARCHAR(30) NOT NULL DEFAULT 'Baik'
    CHECK (kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat'))
);

INSERT INTO kategori (nama, deskripsi) VALUES
  ('Elektronik', 'Perangkat elektronika, catu daya, dan modul praktikum'),
  ('Alat Ukur', 'Instrumen pengukuran tegangan, arus, dan sinyal'),
  ('Alat Perbaikan', 'Perkakas penyolderan, perakitan, dan pemeliharaan');

INSERT INTO item (kategori_id, judul, kode_alat, jumlah, kondisi) VALUES
  (1, 'Oscilloscope Digital 100MHz', '100101', 4, 'Baik'),
  (2, 'Multimeter Digital Fluke', '200101', 10, 'Baik'),
  (3, 'Solder Station Temperatur', '300101', 3, 'Rusak Ringan');