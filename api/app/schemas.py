from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import date

# Base configuration to read from ORM objects and allow camelCase aliases
class CamelModel(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class ReviewOut(CamelModel):
    author: str
    rating: int
    body: str


class ColorOut(CamelModel):
    name: str
    hex: str


class SizeOut(CamelModel):
    label: str
    in_stock: bool = Field(alias="inStock") # Frontend doesn't need this, but good practice


class ImageOut(CamelModel):
    src: str
    alt: str


class ProductOut(CamelModel):
    id: str
    name: str
    category: str = Field(validation_alias="category_id") # Frontend expects 'category'
    price_lkr: int = Field(alias="priceLKR")
    short_desc: str = Field(alias="shortDesc")
    description: str
    specs: dict
    badge: Optional[str] = None
    featured: bool
    created_at: date = Field(alias="createdAt")
    
    # These map to the relationships in the ORM
    colors: List[ColorOut]
    # The frontend expects a flat list of strings for sizes, but we have objects.
    # We will handle this specific formatting in the router, or use a custom validator.
    
class CategoryOut(CamelModel):
    id: str
    label: str