from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from ..db import get_db
from ..models import ContactMessage

router = APIRouter()

# Pydantic schema for the incoming request
class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    message: str

@router.post("/contact")
def submit_contact(payload: ContactCreate, db: Session = Depends(get_db)):
    # Save to Postgres
    msg = ContactMessage(
        name=payload.name,
        email=payload.email,
        message=payload.message
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    
    return {"status": "success", "message": "Enquiry received", "id": msg.id}