import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategoriList, setKategoriList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muatAwal() {
      try {
        const [resKat, resItem] = await Promise.all([
          fetch(`${API_URL}/kategori`),
          fetch(`${API_URL}/item`),
        ])
        if (!resKat.ok || !resItem.ok) {
          throw new Error('Gagal memuat data dari server API')
        }
        const [dataKat, dataItem] = await Promise.all([resKat.json(), resItem.json()])
        setKategoriList(dataKat)
        setItems(dataItem)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    muatAwal()
  }, [])

  const tambah = async (itemBaru) => {
    const kat = kategoriList.find((k) => k.nama === itemBaru.kategori)
    const kategoriId = kat ? kat.id : 1

    const res = await fetch(`${API_URL}/item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kategori_id: kategoriId,
        judul: itemBaru.judul,
        kodeAlat: itemBaru.kodeAlat,
        jumlah: Number(itemBaru.jumlah),
        kondisi: itemBaru.kondisi,
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(
        typeof err.detail === 'string'
          ? err.detail
          : err.detail?.[0]?.msg || 'Gagal menyimpan item ke server',
      )
    }

    const tersimpan = await res.json()
    setItems((lama) => [...lama, tersimpan])
    return tersimpan
  }

  const ubah = async (id, itemUbah) => {
    const kat = kategoriList.find((k) => k.nama === itemUbah.kategori)
    const kategoriId = itemUbah.kategori_id ?? (kat ? kat.id : 1)

    const res = await fetch(`${API_URL}/item/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kategori_id: kategoriId,
        judul: itemUbah.judul,
        kodeAlat: itemUbah.kodeAlat,
        jumlah: Number(itemUbah.jumlah),
        kondisi: itemUbah.kondisi,
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(
        typeof err.detail === 'string'
          ? err.detail
          : err.detail?.[0]?.msg || 'Gagal memperbarui item',
      )
    }

    const diperbarui = await res.json()
    setItems((lama) => lama.map((item) => (String(item.id) === String(id) ? diperbarui : item)))
    return diperbarui
  }

  const hapus = async (id) => {
    const res = await fetch(`${API_URL}/item/${id}`, { method: 'DELETE' })
    if (!res.ok && res.status !== 204) {
      throw new Error('Gagal menghapus item dari server')
    }
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
  }

  return (
    <KoleksiContext.Provider
      value={{ items, kategoriList, loading, error, tambah, ubah, hapus }}
    >
      {children}
    </KoleksiContext.Provider>
  )
}