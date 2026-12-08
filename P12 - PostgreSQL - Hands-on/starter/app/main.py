from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Skema validasi input dan output Pydantic
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    id: int

    model_config = {"from_attributes": True}


@app.get("/")
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan"}


# GET /matkul dengan filter sks opsional dan batas bawaan 5 + A = 8
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = 8,
    db: Session = Depends(get_db),
):
    stmt = select(Matkul)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    return db.scalars(stmt.limit(batas)).all()


# GET /matkul/{kode}, mengembalikan 404 bila tidak ditemukan
@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    return matkul


# POST /matkul, menyimpan ke PostgreSQL (201) atau tolak duplikat (409)
@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(m: MatkulIn, db: Session = Depends(get_db)):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == m.kode))
    if sudah_ada:
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    baru = Matkul(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


# Pengayaan: PUT /matkul/{kode} (404 bila kode tidak ditemukan)
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, m: MatkulIn, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    if m.kode != kode:
        bentrok = db.scalar(select(Matkul).where(Matkul.kode == m.kode))
        if bentrok:
            raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    for kunci, nilai in m.model_dump().items():
        setattr(matkul, kunci, nilai)

    db.commit()
    db.refresh(matkul)
    return matkul


# Pengayaan: DELETE /matkul/{kode} (204 saat terhapus, 404 bila tidak ditemukan)
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

    db.delete(matkul)
    db.commit()