"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const BATAS_SKS = 21; // 20 + B (B = 1)
// Saat uji Pertemuan 11 (CORS & FastAPI), ubah baris di bawah menjadi:
// const URL_MATKUL = "http://localhost:8000/matkul";
const URL_MATKUL = "http://localhost:8000/matkul";

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [diambil, setDiambil] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch(URL_MATKUL)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat daftar mata kuliah.");
        return res.json();
      })
      .then((data) => {
        setDaftarMatkul(data);
        setMemuat(false);
      })
      .catch((err) => {
        setGalat(err.message || "Terjadi kesalahan saat mengambil data.");
        setMemuat(false);
      });
  }, []);

  const totalSks = diambil.reduce((total, item) => total + item.sks, 0);
  const batasTercapai = totalSks >= BATAS_SKS;

  function handleAmbil(matkul) {
    if (diambil.some((m) => m.kode === matkul.kode)) return;
    if (totalSks + matkul.sks > BATAS_SKS) return;
    setDiambil([...diambil, matkul]);
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      <p>
        <strong>Total SKS diambil:</strong> {totalSks} / {BATAS_SKS} SKS
      </p>

      {batasTercapai && <p role="alert">Batas SKS tercapai</p>}
      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">{galat}</p>}

      {!memuat && !galat && (
        <div>
          {daftarMatkul.map((m) => {
            const sudahDiambil = diambil.some((item) => item.kode === m.kode);
            const melebihiBatas = totalSks + m.sks > BATAS_SKS;

            return (
              <KartuMatkul
                key={m.kode}
                kode={m.kode}
                nama={m.nama}
                sks={m.sks}
                sudahDiambil={sudahDiambil}
                disabled={sudahDiambil || melebihiBatas}
                onAmbil={() => handleAmbil(m)}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}