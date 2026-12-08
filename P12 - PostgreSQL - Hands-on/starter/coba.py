from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

# Query mata kuliah dengan SKS 3 diurutkan berdasarkan nama
with Session(engine) as db:
    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    daftar_matkul = db.scalars(stmt).all()

    for m in daftar_matkul:
        print(f"{m.kode} - {m.nama} ({m.sks} SKS)")