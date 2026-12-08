-- Bagian 1 Nomor 1: Buat basis data krs_123140113
CREATE DATABASE krs_123140113;

-- Bagian 1 Nomor 2: Tambah data mahasiswa dan ambil 3 mata kuliah di semester 3
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140113', 'Roberto Charlos Sagala');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  (4, 1, 3),
  (4, 2, 3),
  (4, 3, 3);

-- Bagian 1 Nomor 3: Query KRS lengkap semester 3 dengan JOIN tiga tabel
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  mk.kode,
  mk.nama AS nama_matkul,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Bagian 1 Nomor 4: Total SKS per mahasiswa di atas 6 dengan GROUP BY dan HAVING
SELECT
  m.nim,
  m.nama,
  SUM(mk.sks) AS total_sks
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6;