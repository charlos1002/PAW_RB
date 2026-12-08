"use client";

import { useEffect, useState } from "react";

const URL_MATKUL = "http://localhost:8000/matkul";

export default function HalamanKrs() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [pesan, setPesan] = useState("");

  // Ambil daftar mata kuliah dari FastAPI
  useEffect(() => {
    fetch(URL_MATKUL)
      .then((res) => res.json())
      .then((data) => setDaftarMatkul(data))
      .catch(() => {});
  }, []);

  // Kirim data formulir ke endpoint POST /matkul
  async function handleSubmit(e) {
    e.preventDefault();
    setPesan("");

    const res = await fetch(URL_MATKUL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kode: kode.trim(),
        nama: nama.trim(),
        sks: Number(sks),
      }),
    });

    if (res.ok) {
      const dataBaru = await res.json();
      setDaftarMatkul([...daftarMatkul, dataBaru]);
      setKode("");
      setNama("");
      setSks("");
      setPesan("Mata kuliah tersimpan.");
    }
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
        </div>

        <button type="submit" style={{ backgroundColor: "var(--utama)", color: "white" }}>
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