"use client";

import { useRef, useState } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [infoStatus, setInfoStatus] = useState("");
  const [hasilPoin, setHasilPoin] = useState([]);
  const [hasilKategori, setHasilKategori] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);

  const controllerRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setInfoStatus("");

    const controller = new AbortController();
    controllerRef.current = controller;
    setMemuat(true);

    try {
      const respons = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (!respons.ok) {
        if (respons.status === 502) {
          throw new Error(
            "Galat 502: Layanan AI gagal merespons atau format keluaran tidak valid. Silakan coba lagi."
          );
        }
        if (respons.status === 422) {
          throw new Error(
            "Galat 422: Panjang teks harus antara 50 sampai 4300 karakter."
          );
        }
        throw new Error(`Terjadi kesalahan pada server (kode ${respons.status}).`);
      }

      const data = await respons.json();
      setHasilPoin(Array.isArray(data.poin) ? data.poin : []);
      setHasilKategori(data.kategori || "Umum");
      setAdaHasil(true);
    } catch (err) {
      if (err.name === "AbortError") {
        setInfoStatus("Permintaan ringkasan dibatalkan oleh pengguna.");
      } else if (err instanceof TypeError) {
        setGalat(
          "Gagal terhubung ke server FastAPI. Pastikan server backend sedang berjalan."
        );
      } else {
        setGalat(err.message || "Terjadi kesalahan saat memproses ringkasan.");
      }
    } finally {
      setMemuat(false);
      controllerRef.current = null;
    }
  }

  function handleBatal() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  }

  function handleUbahPoin(index, nilaiBaru) {
    setHasilPoin((prev) =>
      prev.map((item, idx) => (idx === index ? nilaiBaru : item))
    );
  }

  return (
    <main style={{ maxWidth: "720px", margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label
          htmlFor="teks-pengumuman"
          style={{ display: "block", fontWeight: "bold", marginBottom: "0.5rem" }}
        >
          Teks Pengumuman (50 – 4300 karakter)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel teks pengumuman ITERA di sini..."
          disabled={memuat}
          style={{ width: "100%", padding: "0.75rem", fontSize: "1rem", boxSizing: "border-box" }}
        />
        <div style={{ fontSize: "0.85rem", color: "#555", marginTop: "0.25rem", marginBottom: "1rem" }}>
          Jumlah karakter: {teks.length} / 4300
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <button
            type="submit"
            disabled={memuat}
            style={{
              padding: "0.6rem 1.25rem",
              fontWeight: "bold",
              cursor: memuat ? "not-allowed" : "pointer",
            }}
          >
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>

          {memuat && (
            <button
              type="button"
              onClick={handleBatal}
              style={{
                padding: "0.6rem 1.25rem",
                backgroundColor: "#dc2626",
                color: "#fff",
                border: "none",
                cursor: "pointer",
              }}
            >
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p style={{ marginTop: "1rem", color: "#1d4ed8", fontWeight: "500" }}>
          Sedang memproses ringkasan dengan AI... (perkiraan waktu 2–5 detik)
        </p>
      )}

      {infoStatus && (
        <p style={{ marginTop: "1rem", padding: "0.75rem", backgroundColor: "#fef3c7", color: "#92400e" }}>
          {infoStatus}
        </p>
      )}

      {galat && (
        <div
          role="alert"
          style={{
            marginTop: "1rem",
            padding: "0.75rem",
            backgroundColor: "#fee2e2",
            color: "#991b1b",
            border: "1px solid #f87171",
          }}
        >
          {galat}
        </div>
      )}

      {adaHasil && (
        <section
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Hasil Ringkasan (Dapat Diedit)</h2>
            <span
              style={{
                backgroundColor: "#e0e7ff",
                color: "#3730a3",
                padding: "0.25rem 0.6rem",
                borderRadius: "4px",
                fontSize: "0.85rem",
                fontWeight: "bold",
              }}
            >
              Dibuat AI
            </span>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="kategori-hasil"
              style={{ display: "block", fontWeight: "bold", marginBottom: "0.35rem" }}
            >
              Kategori
            </label>
            <select
              id="kategori-hasil"
              value={hasilKategori}
              onChange={(e) => setHasilKategori(e.target.value)}
              style={{ padding: "0.5rem", fontSize: "1rem" }}
            >
              <option value="Akademik">Akademik</option>
              <option value="Beasiswa">Beasiswa</option>
              <option value="Kemahasiswaan">Kemahasiswaan</option>
              <option value="Administrasi">Administrasi</option>
              <option value="Umum">Umum</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "0.35rem" }}>
              Poin Ringkasan
            </label>
            {hasilPoin.map((poin, idx) => (
              <div key={idx} style={{ marginBottom: "0.5rem" }}>
                <textarea
                  rows={2}
                  value={poin}
                  onChange={(e) => handleUbahPoin(idx, e.target.value)}
                  style={{ width: "100%", padding: "0.5rem", fontSize: "0.95rem", boxSizing: "border-box" }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}