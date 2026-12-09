import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const AWAL = {
  judul: '',
  kategori: 'Elektronik',
  kodeAlat: '',
  jumlah: 1,
  kondisi: 'Baik',
}

export default function Tambah() {
  const { tambah, ubah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [galatkode, setGalatkode] = useState('')
  const [galatjumlah, setGalatjumlah] = useState('')

  const [memuatAI, setMemuatAI] = useState(false)
  const [saranAI, setSaranAI] = useState(null)
  const [galatAI, setGalatAI] = useState('')
  const [infoAI, setInfoAI] = useState('')
  const controllerRef = useRef(null)

  const ubahInput = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mintaSaranAI = async () => {
    setGalat('')
    setGalatAI('')
    setInfoAI('')

    if (form.judul.trim().length < 3) {
      setGalat('Isi Nama Alat minimal 3 karakter sebelum meminta saran AI.')
      return
    }

    const controller = new AbortController()
    controllerRef.current = controller
    setMemuatAI(true)

    try {
      const res = await fetch(`${API_URL}/ai/saran-alat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul.trim() }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(
          typeof err.detail === 'string'
            ? err.detail
            : `Gagal mendapatkan saran AI (kode ${res.status}).`
        )
      }

      const data = await res.json()
      setSaranAI(data)
      setGalatkode('')

      if (data.keyakinan >= 0.7) {
        setForm((prev) => ({
          ...prev,
          kategori: data.kategori,
          kodeAlat: data.kodeAlat,
        }))
      } else {
        setInfoAI(
          'Saran AI memiliki keyakinan rendah — silakan periksa kategori dan kode alat secara manual.'
        )
        setForm((prev) => ({
          ...prev,
          kodeAlat: prev.kodeAlat || data.kodeAlat,
        }))
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setInfoAI('Permintaan saran AI dibatalkan.')
      } else if (err instanceof TypeError) {
        setGalatAI('Gagal terhubung ke server FastAPI. Pastikan backend berjalan.')
      } else {
        setGalatAI(err.message || 'Terjadi kesalahan saat memanggil AI.')
      }
    } finally {
      setMemuatAI(false)
      controllerRef.current = null
    }
  }

  const batalSaranAI = () => {
    if (controllerRef.current) {
      controllerRef.current.abort()
    }
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')
    setGalatkode('')
    setGalatjumlah('')

    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    if (!form.kodeAlat.trim().match(/^\d+$/)) {
      setGalatkode('Kode Alat wajib diisi Angka.')
      return
    }
    if (Number(form.jumlah) <= 0) {
      setGalatjumlah('Jumlah wajib diisi dan harus lebih dari 0.')
      return
    }

    try {
      const sedangPakaiKodeLama =
        saranAI &&
        saranAI.status === 'sudah_ada' &&
        saranAI.item_cocok_id &&
        form.kodeAlat.trim() === saranAI.kodeAlat

      if (sedangPakaiKodeLama) {
        await ubah(saranAI.item_cocok_id, {
          judul: saranAI.judul_cocok || form.judul.trim(),
          kategori: form.kategori,
          kodeAlat: saranAI.kodeAlat,
          jumlah: Number(saranAI.jumlah_saat_ini || 0) + Number(form.jumlah),
          kondisi: form.kondisi,
        })
      } else {
        await tambah({
          ...form,
          judul: form.judul.trim(),
          kodeAlat: form.kodeAlat.trim(),
          jumlah: Number(form.jumlah),
        })
      }
      navigate('/koleksi')
    } catch (err) {
      setGalatkode(err.message)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Inventaris</h1>

      <label htmlFor="judul">Judul (Nama Alat)</label>
      <input
        id="judul"
        name="judul"
        value={form.judul}
        onChange={ubahInput}
        placeholder="Contoh: Oscilloscope Digital 100MHz"
      />
      {galat && <p role="alert">{galat}</p>}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={mintaSaranAI}
          disabled={memuatAI}
          style={{ backgroundColor: '#1d4ed8', color: '#fff' }}
        >
          {memuatAI ? 'Menganalisis AI...' : 'Saran Kategori & Kode Alat (AI)'}
        </button>

        {memuatAI && (
          <button
            type="button"
            onClick={batalSaranAI}
            style={{ backgroundColor: '#dc2626', color: '#fff' }}
          >
            Batalkan
          </button>
        )}
      </div>

      {memuatAI && (
        <p style={{ color: '#1d4ed8', fontSize: '0.9rem', marginTop: '0.4rem' }}>
          Memuat saran kategori dan pengecekan kode alat dari AI... (perkiraan 2–5 detik)
        </p>
      )}

      {infoAI && (
        <p
          style={{
            backgroundColor: '#fef3c7',
            color: '#92400e',
            padding: '0.6rem',
            borderRadius: '6px',
            fontSize: '0.9rem',
          }}
        >
          {infoAI}
        </p>
      )}

      {galatAI && <p role="alert">{galatAI}</p>}

      {saranAI && (
        <div
          style={{
            marginTop: '0.75rem',
            marginBottom: '0.75rem',
            padding: '0.75rem',
            borderRadius: '6px',
            border: '1px solid #93c5fd',
            backgroundColor: '#eff6ff',
            color: '#1e3a8a',
            fontSize: '0.9rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Rekomendasi Sistem (Dapat Diedit)</strong>
            <span
              style={{
                backgroundColor: '#1d4ed8',
                color: '#fff',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.78rem',
                fontWeight: 'bold',
              }}
            >
              {saranAI.keyakinan >= 0.7 ? 'Dibuat AI' : 'Dibuat AI (Perlu Verifikasi)'}
            </span>
          </div>
          <p style={{ margin: '0.4rem 0 0' }}>
            Status:{' '}
            <strong>
              {saranAI.status === 'sudah_ada'
                ? `Alat sudah terdaftar (${saranAI.judul_cocok} — stok saat ini: ${saranAI.jumlah_saat_ini})`
                : 'Alat baru (kode otomatis dibuat)'}
            </strong>
          </p>
          <p style={{ margin: '0.25rem 0 0' }}>
            Kategori: <strong>{saranAI.kategori}</strong> | Kode Alat:{' '}
            <strong>{saranAI.kodeAlat}</strong> (Keyakinan: {Math.round(saranAI.keyakinan * 100)}%)
          </p>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem' }}>{saranAI.alasan}</p>
        </div>
      )}

      <label htmlFor="kategori">Kategori (Bisa Diedit)</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubahInput}>
        <option>Elektronik</option>
        <option>Alat Ukur</option>
        <option>Alat Perbaikan</option>
      </select>

      <label htmlFor="kodeAlat">Kode Alat (Bisa Diedit)</label>
      <input
        id="kodeAlat"
        name="kodeAlat"
        value={form.kodeAlat}
        onChange={ubahInput}
        placeholder="Klik Saran AI atau isi angka manual"
      />
      {galatkode && <p role="alert">{galatkode}</p>}

      <label htmlFor="jumlah">
        {saranAI?.status === 'sudah_ada' && form.kodeAlat.trim() === saranAI.kodeAlat
          ? 'Jumlah Tambahan Stok'
          : 'Jumlah'}
      </label>
      <input
        id="jumlah"
        name="jumlah"
        type="number"
        min="0"
        step="1"
        value={form.jumlah}
        onChange={ubahInput}
        onKeyDown={(e) => {
          if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault()
        }}
      />
      {galatjumlah && <p role="alert">{galatjumlah}</p>}

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubahInput}>
        <option>Baik</option>
        <option>Rusak Ringan</option>
        <option>Rusak Berat</option>
      </select>

      <button type="submit">
        {saranAI?.status === 'sudah_ada' && form.kodeAlat.trim() === saranAI.kodeAlat
          ? 'Simpan & Tambahkan ke Stok Lama'
          : 'Simpan'}
      </button>
    </form>
  )
}