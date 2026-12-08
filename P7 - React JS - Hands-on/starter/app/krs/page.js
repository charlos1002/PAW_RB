"use client";

import { useEffect, useState } from "react";

const URL_MATKUL = "http://localhost:8000/matkul";

export default function HalamanKrs() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  // Ambil daftar mata kuliah dari FastAPI
  useEffect(() => {
    fetch(URL_MATKUL)
      .then((res) => res.json())
      .then((data) => setDaftarMatkul(data))
      .catch(() => {});
  }, []);

  // Kirim POST dan tangani error validasi 422 dari FastAPI
  async function handleSubmit(e) {
    e.preventDefault();
    setGalat({});
    setPesan("");

    const res = await fetch(URL_MATKUL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kode: kode.trim(),
        nama: nama.trim(),
        sks: sks === "" ? null : Number(sks),
      }),
    });

    // Petakan detail error 422 ke masing-masing kolom
    if (res.status === 422) {
      const { detail } = await res.json();
      const errorKolom = {};
      for (const err of detail) {
        const namaKolom = err.loc[err.loc.length - 1];
        errorKolom[namaKolom] = err.msg;
      }
      setGalat(errorKolom);
      return;
    }

    if (res.status === 409) {
      const { detail } = await res.json();
      setGalat({ kode: detail });
      return;
    }

    if (!res.ok) {
      setGalat({ umum: "Gagal menyimpan. Coba lagi." });
      return;
    }

    const dataBaru = await res.json();
    setDaftarMatkul([...daftarMatkul, dataBaru]);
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

        <button type="submit" style={{ backgroundColor: "var(--utama)", color: "white" }}>
          Tambah Mata Kuliah
        </button>

        {galat.umum && <p role="alert">{galat.umum}</p>}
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