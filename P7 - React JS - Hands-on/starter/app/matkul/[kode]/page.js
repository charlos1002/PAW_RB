"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const URL_MATKUL = "http://localhost:8000/matkul";

export default function DetailMatkul() {
  const { kode } = useParams();
  const [matkul, setMatkul] = useState(null);
  const [memuat, setMemuat] = useState(true);

  // Ambil detail mata kuliah berdasarkan kode dari FastAPI
  useEffect(() => {
    fetch(`${URL_MATKUL}/${kode}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setMatkul(data);
        setMemuat(false);
      })
      .catch(() => setMemuat(false));
  }, [kode]);

  if (memuat) return <p>Memuat mata kuliah...</p>;

  if (!matkul) {
    return (
      <main>
        <p role="alert">Mata kuliah dengan kode {kode} tidak ditemukan.</p>
        <Link href="/">Kembali ke Beranda</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>{matkul.nama}</h1>
      <p><strong>Kode:</strong> {matkul.kode}</p>
      <p><strong>SKS:</strong> {matkul.sks}</p>
      <Link href="/">← Kembali ke Beranda</Link>
    </main>
  );
}