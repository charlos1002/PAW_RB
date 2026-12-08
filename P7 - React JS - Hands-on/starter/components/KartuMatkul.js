import Link from "next/link";
import styles from "./kartu.module.css";

export default function KartuMatkul({
  kode,
  nama,
  sks,
  onAmbil,
  disabled,
  sudahDiambil,
}) {
  return (
    <article className={styles.kartu}>
      <p style={{ margin: 0, fontSize: "0.9rem", opacity: 0.8 }}>{kode}</p>
      <h2 style={{ margin: "4px 0" }}>
        <Link href={`/matkul/${kode}`}>{nama}</Link>
      </h2>
      <p style={{ margin: "4px 0 12px" }}>{sks} SKS</p>

      {onAmbil && (
        <button type="button" onClick={onAmbil} disabled={disabled}>
          {sudahDiambil ? "Sudah diambil" : "Ambil mata kuliah"}
        </button>
      )}
    </article>
  );
}