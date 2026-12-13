from app.db import SessionLocal
from app.models import Product, Category

db = SessionLocal()

try:
    # Query the tables using the ORM
    products = db.query(Product).all()
    categories = db.query(Category).all()
    
    print(f"✅ ORM mapped successfully!")
    print(f"Found {len(categories)} categories and {len(products)} products.")
    
except Exception as e:
    print(f"❌ ORM failed: {e}")
finally:
    db.close()