from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..db import get_db
from .. import models, schemas

router = APIRouter()

# Helper to format the product exactly like the frontend expects
def format_product(p: models.Product) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "category": p.category_id,
        "priceLKR": p.price_lkr,
        "shortDesc": p.short_desc,
        "description": p.description,
        "specs": p.specs,
        "badge": p.badge,
        "featured": p.featured,
        "createdAt": p.created_at.isoformat(),
        "colors": [{"name": c.name, "hex": c.hex} for c in p.colors],
        # Reconstruct the exact array format your frontend used
        "sizes": [s.label for s in p.sizes],
        "outOfStockSizes": [s.label for s in p.sizes if not s.in_stock],
        "images": [{"src": i.src, "alt": i.alt} for i in p.images],
        "reviews": [{"author": r.author, "rating": r.rating, "body": r.body} for r in p.reviews]
    }

@router.get("/products")
def get_all_products(db: Session = Depends(get_db)):
    products = db.query(models.Product).all()
    return [format_product(p) for p in products]

@router.get("/products/{product_id}")
def get_product(product_id: str, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return format_product(product)

@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.sort_order).all()