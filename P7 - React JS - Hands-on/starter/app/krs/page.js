"use client";

import { useEffect, useState } from "react";

// Saat uji Pertemuan 11 Bagian 4, ubah ke "http://localhost:8000/matkul"
const URL_MATKUL = "/matkul.json";

export default function HalamanKrs() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    fetch(URL_MATKUL)
      .then((res) => res.json())
      .then((data) => setDaftarMatkul(data))
      .catch(() => {});
  }, []);

  function validasiLokal() {
    const err = {};
    if (!/^IF\d{2}-\d{5}$/.test(kode.trim())) {
      err.kode = "Kode harus berpola IF00-00000.";
    }
    if (nama.trim().length < 3) {
      err.nama = "Nama mata kuliah minimal 3 karakter.";
    }
    const nilaiSks = Number(sks);
    if (!sks || Number.isNaN(nilaiSks) || nilaiSks < 1 || nilaiSks > 6) {
      err.sks = "SKS harus berupa angka 1 sampai 6.";
    }
    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setPesan("");

    const hasilCek = validasiLokal();
    if (Object.keys(hasilCek).length > 0) {
      setGalat(hasilCek);
      return;
    }

    setGalat({});
    const matkulBaru = {
      kode: kode.trim(),
      nama: nama.trim(),
      sks: Number(sks),
    };

    setDaftarMatkul([...daftarMatkul, matkulBaru]);
    setKode("");
    setNama("");
    setSks("");
    setPesan("Mata kuliah tersimpan.");
  }

  return (
    <main>
      <h1>Daftar dan Tambah Mata Kuliah (KRS)</h1>

      <form onSubmit={handleSubmit} style={{ maxWidth: "420px", marginBottom: "24px" }}>
        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="kode">Kode Mata Kuliah</label>
          <input
            id="kode"
            type="text"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="IF25-22014"
            style={{ display: "block", width: "100%", padding: "6px" }}
          />
          {galat.kode && <small role="alert">{galat.kode}</small>}
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="nama">Nama Mata Kuliah</label>
          <input
            id="nama"
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Pengembangan Aplikasi Web"
            style={{ display: "block", width: "100%", padding: "6px" }}
          />
          {galat.nama && <small role="alert">{galat.nama}</small>}
        </div>

        <div style={{ marginBottom: "12px" }}>
          <label htmlFor="sks">SKS</label>
          <input
            id="sks"
            type="number"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
            placeholder="3"
            style={{ display: "block", width: "100%", padding: "6px" }}
          />
          {galat.sks && <small role="alert">{galat.sks}</small>}
        </div>

        <button
          type="submit"
          style={{ backgroundColor: "var(--utama)", color: "white" }}
        >
          Tambah Mata Kuliah
        </button>

        {pesan && <p style={{ color: "green" }}>{pesan}</p>}
      </form>

      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama Mata Kuliah</th>
            <th>SKS</th>
          </tr>
        </thead>
        <tbody>
          {daftarMatkul.map((m) => (
            <tr key={m.kode}>
              <td>{m.kode}</td>
              <td>{m.nama}</td>
              <td>{m.sks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}