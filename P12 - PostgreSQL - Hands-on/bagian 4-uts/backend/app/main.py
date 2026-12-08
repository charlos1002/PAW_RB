from typing import Literal
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Item, Kategori

app = FastAPI(title="API Inventaris Laboratorium UTS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class KategoriIn(BaseModel):
    nama: str = Field(min_length=2, max_length=50)
    deskripsi: str | None = None


class KategoriOut(KategoriIn):
    id: int

    model_config = {"from_attributes": True}


class ItemIn(BaseModel):
    kategori_id: int
    judul: str = Field(min_length=3, max_length=150)
    kodeAlat: str = Field(pattern=r"^\d+$", max_length=20)
    jumlah: int = Field(gt=0)
    kondisi: Literal["Baik", "Rusak Ringan", "Rusak Berat"] = "Baik"


class ItemOut(BaseModel):
    id: int
    kategori_id: int
    kategori: str
    judul: str
    kodeAlat: str
    jumlah: int
    kondisi: str

    model_config = {"from_attributes": True}


@app.get("/")
def beranda():
    return {"pesan": "API Inventaris Laboratorium berjalan"}


@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.id)).all()


@app.post("/kategori", response_model=KategoriOut, status_code=201)
def tambah_kategori(data: KategoriIn, db: Session = Depends(get_db)):
    if db.scalar(select(Kategori).where(Kategori.nama == data.nama.strip())):
        raise HTTPException(status_code=409, detail="Nama kategori sudah ada")
    baru = Kategori(nama=data.nama.strip(), deskripsi=data.deskripsi)
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.get("/item", response_model=list[ItemOut])
def daftar_item(
    kategori_id: int | None = None,
    kondisi: str | None = None,
    db: Session = Depends(get_db),
):
    stmt = (
        select(Item)
        .options(joinedload(Item.kategori_rel))
        .order_by(Item.id.asc())
    )
    if kategori_id is not None:
        stmt = stmt.where(Item.kategori_id == kategori_id)
    if kondisi is not None:
        stmt = stmt.where(Item.kondisi == kondisi)
    return db.scalars(stmt).all()


@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = db.scalar(
        select(Item)
        .options(joinedload(Item.kategori_rel))
        .where(Item.id == item_id)
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return item


@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(data: ItemIn, db: Session = Depends(get_db)):
    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    if db.scalar(select(Item).where(Item.kode_alat == data.kodeAlat.strip())):
        raise HTTPException(status_code=409, detail="Kode Alat sudah terdaftar")

    baru = Item(
        kategori_id=data.kategori_id,
        judul=data.judul.strip(),
        kode_alat=data.kodeAlat.strip(),
        jumlah=data.jumlah,
        kondisi=data.kondisi,
    )
    db.add(baru)
    db.commit()

    return db.scalar(
        select(Item)
        .options(joinedload(Item.kategori_rel))
        .where(Item.id == baru.id)
    )


@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, data: ItemIn, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    if not db.get(Kategori, data.kategori_id):
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    bentrok = db.scalar(
        select(Item).where(
            Item.kode_alat == data.kodeAlat.strip(),
            Item.id != item_id,
        )
    )
    if bentrok:
        raise HTTPException(status_code=409, detail="Kode Alat sudah terdaftar")

    item.kategori_id = data.kategori_id
    item.judul = data.judul.strip()
    item.kode_alat = data.kodeAlat.strip()
    item.jumlah = data.jumlah
    item.kondisi = data.kondisi

    db.commit()

    return db.scalar(
        select(Item)
        .options(joinedload(Item.kategori_rel))
        .where(Item.id == item.id)
    )


@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")

    db.delete(item)
    db.commit()