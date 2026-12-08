from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    # Tambah satu mata kuliah baru dan simpan permanen ke PostgreSQL
    matkul_baru = Matkul(kode="IF25-22050", nama="Kecerdasan Buatan", sks=3)
    db.add(matkul_baru)
    db.commit()

    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for m in db.scalars(stmt).all():
        print(f"{m.kode} - {m.nama} ({m.sks} SKS)")