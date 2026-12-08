from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

# Bagian 3 Nomor 1: Model Pydantic
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)

class MatkulOut(MatkulIn):
    id: int

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A = 8)
@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 8):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]

# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# Bagian 2 Nomor 4: GET /halo/{nama}
@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}"}

# Bagian 3 Nomor 2 : POST /matkul 
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(m: MatkulIn):
    if any(item["kode"] == m.kode for item in DATA):
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
    baru = {"id": len(DATA) + 1, **m.model_dump()}
    DATA.append(baru)
    return baru

# Bagian 3 Nomor 4 : PUT /matkul/{kode} 
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, m: MatkulIn):
    for i, item in enumerate(DATA):
        if item["kode"] == kode:
            diperbarui = {"id": item.get("id", i + 1), **m.model_dump()}
            DATA[i] = diperbarui
            return diperbarui
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# Bagian 4 Nomor 1: DELETE /matkul/{kode}
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    for i, item in enumerate(DATA):
        if item["kode"] == kode:
            DATA.pop(i)
            return
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")