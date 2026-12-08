from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori_rel")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (
        CheckConstraint("LENGTH(TRIM(judul)) >= 3", name="item_judul_min_check"),
        CheckConstraint("kode_alat ~ '^[0-9]+$'", name="item_kode_alat_numerik_check"),
        CheckConstraint("jumlah > 0", name="item_jumlah_positif_check"),
        CheckConstraint(
            "kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat')",
            name="item_kondisi_check",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    judul: Mapped[str] = mapped_column(String(150), nullable=False)
    kode_alat: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    jumlah: Mapped[int] = mapped_column(Integer, nullable=False)
    kondisi: Mapped[str] = mapped_column(String(30), nullable=False, default="Baik")

    kategori_rel: Mapped["Kategori"] = relationship(back_populates="items")

    @property
    def kodeAlat(self) -> str:
        return self.kode_alat

    @property
    def kategori(self) -> str:
        return self.kategori_rel.nama if self.kategori_rel else ""