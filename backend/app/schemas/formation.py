import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict

from app.models.formation import StatutFormation, TypeRessource, CategorieFormation, NiveauFormation


# ─── Ressource ───
class RessourceBase(BaseModel):
    titre: str
    type: TypeRessource
    url: str

class RessourceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    titre: str
    type: TypeRessource
    cours_id: uuid.UUID
    url: Optional[str] = None
    nom_fichier_original: Optional[str] = None
    taille_octets: Optional[int] = None
    mime_type: Optional[str] = None
    created_at: datetime
    uploaded_by_id: Optional[uuid.UUID] = None


class RessourceLienCreate(BaseModel):
    """Pour le type LIEN uniquement — pas d'upload de fichier."""
    titre: str
    url: str
class RessourceCreate(RessourceBase):
    pass


# ─── Cours ───
class CoursBase(BaseModel):
    titre: str
    description: Optional[str] = None
    ordre: int = 0


class CoursCreate(CoursBase):
    pass

class ActiviteBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    titre: str
    type: str
class CoursRead(CoursBase):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    chapitre_id: uuid.UUID        
    ressources: list[RessourceRead] = []
    activites: list[ActiviteBrief] = []  
#-----chapitre---------
class ChapitreBase(BaseModel):
    titre: str
    ordre: int = 0

class ChapitreCreate(ChapitreBase):
    pass

class ChapitreRead(ChapitreBase):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    module_id: uuid.UUID
    cours: list[CoursRead] = []


# ─── Module ───
class ModuleBase(BaseModel):
    titre: str
    ordre: int = 0


class ModuleCreate(ModuleBase):
    pass

class ModuleRead(ModuleBase):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    formation_id: uuid.UUID
    chapitres: list[ChapitreRead] = [] 



# ─── Formation ───
class FormationBase(BaseModel):
    titre: str
    description: Optional[str] = None


class FormationCreate(FormationBase):
    categorie: Optional[CategorieFormation] = None
    niveau: Optional[NiveauFormation] = None


class FormationUpdate(BaseModel):
    titre: Optional[str] = None
    description: Optional[str] = None


class FormationRead(FormationBase):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    statut: StatutFormation
    formateur_id: uuid.UUID
    created_at: datetime
    categorie: Optional[CategorieFormation] = None
    niveau: Optional[NiveauFormation] = None


class FormationDetail(FormationRead):
    modules: list[ModuleRead] = []



