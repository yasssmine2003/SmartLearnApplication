import enum
import uuid
from datetime import datetime

from sqlalchemy import String, Text, Enum, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID

from app.database.base import Base
from typing import Optional

class StatutFormation(str, enum.Enum):
    BROUILLON = "brouillon"
    PUBLIEE = "publiee"
    ARCHIVEE = "archivee"
class CategorieFormation(str, enum.Enum):
    SCRATCH = "scratch"
    PYTHON = "python"
    ALGORITHMES = "algorithmes"
    ROBOTIQUE = "robotique"
    CYBERSECURITE = "cybersecurite"
    IA = "ia"
class NiveauFormation(str, enum.Enum):
    DEBUTANT = "debutant"
    INTERMEDIAIRE = "intermediaire"
    AVANCE = "avance"


class Formation(Base):
    __tablename__ = "formations"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    statut: Mapped[StatutFormation] = mapped_column(Enum(StatutFormation), default=StatutFormation.BROUILLON)
    formateur_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    modules: Mapped[list["Module"]] = relationship(
        back_populates="formation", cascade="all, delete-orphan", order_by="Module.ordre"
    )
    prerequis_formation_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("formations.id"), nullable=True
    )
    categorie: Mapped[Optional[CategorieFormation]] = mapped_column(Enum(CategorieFormation), nullable=True)
    niveau: Mapped[Optional[NiveauFormation]] = mapped_column(Enum(NiveauFormation), nullable=True)


class Module(Base):
    __tablename__ = "modules"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    ordre: Mapped[int] = mapped_column(Integer, default=0)
    formation_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("formations.id"), nullable=False)

    formation: Mapped["Formation"] = relationship(back_populates="modules")
    chapitres: Mapped[list["Chapitre"]] = relationship(
        back_populates="module", cascade="all, delete-orphan", order_by="Chapitre.ordre"
    )
    # ⚠️ L'ancienne relation directe `cours` est RETIRÉE d'ici — un Cours dépend
    # maintenant d'un Chapitre, plus directement d'un Module.


class Cours(Base):
    __tablename__ = "cours"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=True)
    ordre: Mapped[int] = mapped_column(Integer, default=0)
    chapitre_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("chapitres.id"), nullable=False)

    chapitre: Mapped["Chapitre"] = relationship(back_populates="cours")
    ressources: Mapped[list["Ressource"]] = relationship(back_populates="cours", cascade="all, delete-orphan")
    activites: Mapped[list["Activite"]] = relationship(
        back_populates="cours",
        cascade="all, delete-orphan"
    )


class TypeRessource(str, enum.Enum):
    PDF = "pdf"
    VIDEO = "video"
    IMAGE = "image"
    DOCUMENT = "document"
    ARCHIVE = "archive"
    LIEN = "lien"


class Ressource(Base):
    __tablename__ = "ressources"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[TypeRessource] = mapped_column(Enum(TypeRessource), nullable=False)

    # Pour le type LIEN uniquement
    url: Mapped[str] = mapped_column(String(500), nullable=True)

    # Pour les fichiers uploadés (tous les autres types)
    chemin_stockage: Mapped[str] = mapped_column(String(500), nullable=True)
    nom_fichier_original: Mapped[str] = mapped_column(String(255), nullable=True)
    taille_octets: Mapped[int] = mapped_column(Integer, nullable=True)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=True)

    uploaded_by_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    cours_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("cours.id"), nullable=False)

    cours: Mapped["Cours"] = relationship(back_populates="ressources")
    uploaded_by: Mapped["User"] = relationship()

class Chapitre(Base):
    __tablename__ = "chapitres"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    titre: Mapped[str] = mapped_column(String(255), nullable=False)
    ordre: Mapped[int] = mapped_column(Integer, default=0)
    module_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("modules.id"), nullable=False)

    module: Mapped["Module"] = relationship(back_populates="chapitres")
    cours: Mapped[list["Cours"]] = relationship(
        back_populates="chapitre", cascade="all, delete-orphan", order_by="Cours.ordre"
    )

   