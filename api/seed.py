# ==========================================================================
# MONSOON — seed.py
# Populates the database with the 10 products from products.js.
# Run this from the api/ folder: python seed.py
# ==========================================================================

from app.db import SessionLocal
from app.models import Category, Product, ProductImage, ProductColor, ProductSize, Review
from datetime import date

db = SessionLocal()

def seed_data():
    print("Clearing existing data...")
    # Delete in reverse order of dependencies
    db.query(Review).delete()
    db.query(ProductSize).delete()
    db.query(ProductColor).delete()
    db.query(ProductImage).delete()
    db.query(Product).delete()
    db.query(Category).delete()
    db.commit()

    print("Seeding categories...")
    categories = [
        Category(id="run", label="Run", sort_order=1),
        Category(id="train", label="Train", sort_order=2),
        Category(id="court", label="Court", sort_order=3),
        Category(id="recovery", label="Recovery", sort_order=4),
    ]
    db.add_all(categories)
    db.commit()

    print("Seeding products...")
    
    products = [
        {
            "id": "gale-tee",
            "name": "Gale Tee",
            "category_id": "run",
            "price_lkr": 9500,
            "short_desc": "Run · Siro micro-mesh",
            "description": "Built for the winds that cut across Galle Face at dawn. Siro micro-mesh pulls sweat off the skin in under twenty minutes and holds its shape through the third wash.",
            "specs": {"weight": "145 gsm", "dryTime": "18 min", "tested": "32°C / 88%", "location": "Galle Face Green"},
            "badge": "New",
            "featured": True,
            "created_at": date(2024, 12, 10),
            "colors": [{"name": "Monsoon", "hex": "#12565A"}, {"name": "Bone", "hex": "#F4F0E8"}, {"name": "Signal", "hex": "#F0512B"}],
            "sizes": [{"label": "XS", "in_stock": True}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": False}],
            "images": [{"src": "img/products/gale-tee.jpeg", "alt": "Gale Tee — front"}],
            "reviews": [{"author": "Dilani P.", "rating": 5, "body": "Wore it for the Colombo marathon training block. It never stuck to my back."}]
        },
        {
            "id": "lagoon-short",
            "name": "Lagoon Short",
            "category_id": "run",
            "price_lkr": 11500,
            "short_desc": "Run · 5-inch inseam",
            "description": "A 5-inch inseam cut for long, humid runs. The inner brief is bonded, not stitched, so there is nothing to chafe between kilometre six and sixteen.",
            "specs": {"weight": "110 gsm", "dryTime": "12 min", "tested": "33°C / 91%", "location": "Negombo lagoon circuit"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 10, 5),
            "colors": [{"name": "Ink", "hex": "#0F1A1C"}, {"name": "Monsoon", "hex": "#12565A"}, {"name": "Sand", "hex": "#DED7C9"}],
            "sizes": [{"label": "XS", "in_stock": True}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/lagoon-short.jpeg", "alt": "Lagoon Short — front"}],
            "reviews": [{"author": "Nimal F.", "rating": 5, "body": "No chafe at all. Did 18k in them without a thought."}]
        },
        {
            "id": "southwest-legging",
            "name": "Southwest Legging",
            "category_id": "run",
            "price_lkr": 12500,
            "short_desc": "Run · High-rise, side pocket",
            "description": "Southwest monsoon weather does not stop a training block. These leggings hold their compression when wet and dry flat against the skin.",
            "specs": {"weight": "220 gsm", "dryTime": "25 min", "tested": "28°C / 95%", "location": "Knuckles Range foothills"},
            "badge": None,
            "featured": True,
            "created_at": date(2024, 11, 20),
            "colors": [{"name": "Ink", "hex": "#0F1A1C"}, {"name": "Monsoon", "hex": "#12565A"}],
            "sizes": [{"label": "XS", "in_stock": True}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/southwest-legging.jpeg", "alt": "Southwest Legging — front"}],
            "reviews": [{"author": "Ishara K.", "rating": 5, "body": "The pocket actually holds a phone. That alone is worth it."}]
        },
        {
            "id": "dry-zone-tank",
            "name": "Dry Zone Tank",
            "category_id": "train",
            "price_lkr": 7900,
            "short_desc": "Train · Racerback",
            "description": "A racerback tank built for the sweaty middle of a session. Air channels between the shoulder blades move heat out; the hem stays put through the last set.",
            "specs": {"weight": "130 gsm", "dryTime": "14 min", "tested": "34°C / 76%", "location": "Colombo indoor gym"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 8, 15),
            "colors": [{"name": "Bone", "hex": "#F4F0E8"}, {"name": "Monsoon", "hex": "#12565A"}, {"name": "Heat", "hex": "#F0512B"}],
            "sizes": [{"label": "XS", "in_stock": False}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/dry-zone-tank.jpeg", "alt": "Dry Zone Tank — front"}],
            "reviews": [{"author": "Chamith R.", "rating": 5, "body": "Wore it in a 34° gym session. It moved the heat out."}]
        },
        {
            "id": "heat-index-singlet",
            "name": "Heat Index Singlet",
            "category_id": "train",
            "price_lkr": 8500,
            "short_desc": "Train · Relaxed cut",
            "description": "For the hours when the heat index edges past 40. Relaxed through the chest and shoulders, loose at the hem, with a fabric that holds a wetness film rather than soaking it through.",
            "specs": {"weight": "120 gsm", "dryTime": "11 min", "tested": "36°C / 82%", "location": "Jaffna"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 7, 20),
            "colors": [{"name": "Bone", "hex": "#F4F0E8"}, {"name": "Ink", "hex": "#0F1A1C"}, {"name": "Signal", "hex": "#F0512B"}],
            "sizes": [{"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/heat-index-singlet.jpeg", "alt": "Heat Index Singlet — front"}],
            "reviews": [{"author": "Sachini P.", "rating": 5, "body": "Wore it to Jaffna in May. Genuinely cooler than my old singlet."}]
        },
        {
            "id": "peak-shell",
            "name": "Peak Shell",
            "category_id": "train",
            "price_lkr": 24500,
            "short_desc": "Train · Packable, 2.5-layer",
            "description": "A 2.5-layer shell for the sudden downpours that do not announce themselves. Packs into its own chest pocket, weighs under 180g, and still breathes on the climb to World's End.",
            "specs": {"weight": "60 gsm", "dryTime": "8 min", "tested": "12°C / 100%", "location": "Horton Plains"},
            "badge": "Last 3",
            "featured": True,
            "created_at": date(2024, 11, 1),
            "colors": [{"name": "Ink", "hex": "#0F1A1C"}, {"name": "Monsoon", "hex": "#12565A"}],
            "sizes": [{"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": False}],
            "images": [{"src": "img/products/peak-shell.jpeg", "alt": "Peak Shell — front"}],
            "reviews": [{"author": "Malsha N.", "rating": 5, "body": "Packs into its own pocket, kept me dry on the Horton Plains walk."}]
        },
        {
            "id": "court-dry-polo",
            "name": "Court Dry Polo",
            "category_id": "court",
            "price_lkr": 13500,
            "short_desc": "Court · Piqué knit",
            "description": "Court whites, redone. A piqué polo that wicks, does not go see-through when wet, and keeps its collar through a five-set match at the Singhalese Sports Club.",
            "specs": {"weight": "185 gsm", "dryTime": "22 min", "tested": "31°C / 86%", "location": "SSC Colombo"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 9, 12),
            "colors": [{"name": "Bone", "hex": "#F4F0E8"}, {"name": "Ink", "hex": "#0F1A1C"}, {"name": "Monsoon", "hex": "#12565A"}],
            "sizes": [{"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/court-dry-polo.jpeg", "alt": "Court Dry Polo — front"}],
            "reviews": [{"author": "Fathima A.", "rating": 5, "body": "Played five sets. Collar held. No see-through moment."}]
        },
        {
            "id": "kandy-court-short",
            "name": "Kandy Court Short",
            "category_id": "court",
            "price_lkr": 10500,
            "short_desc": "Court · 7-inch inseam",
            "description": "A 7-inch short cut for court movement — tennis, netball, badminton. Deep side pockets that do not spill. A drawcord that stays tied.",
            "specs": {"weight": "140 gsm", "dryTime": "16 min", "tested": "29°C / 84%", "location": "Kandy"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 9, 12),
            "colors": [{"name": "Bone", "hex": "#F4F0E8"}, {"name": "Ink", "hex": "#0F1A1C"}, {"name": "Monsoon", "hex": "#12565A"}],
            "sizes": [{"label": "XS", "in_stock": True}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/kandy-court-short.jpeg", "alt": "Kandy Court Short — front"}],
            "reviews": [{"author": "Priyantha S.", "rating": 5, "body": "Pockets do not spill. Drawcord stays tied. End of review."}]
        },
        {
            "id": "monsoon-hoodie",
            "name": "Monsoon Hoodie",
            "category_id": "recovery",
            "price_lkr": 18500,
            "short_desc": "Recovery · 380 gsm French terry",
            "description": "Worn after, not during. Heavy French terry that traps heat without weight; a hood that actually covers the ears; cuffs that hold.",
            "specs": {"weight": "380 gsm", "dryTime": "45 min", "tested": "26°C / 78%", "location": "post-session"},
            "badge": "New",
            "featured": True,
            "created_at": date(2024, 12, 18),
            "colors": [{"name": "Ink", "hex": "#0F1A1C"}, {"name": "Bone", "hex": "#F4F0E8"}, {"name": "Monsoon", "hex": "#12565A"}],
            "sizes": [{"label": "XS", "in_stock": True}, {"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}, {"label": "XL", "in_stock": True}],
            "images": [{"src": "img/products/monsoon-hoodie.jpeg", "alt": "Monsoon Hoodie — front"}],
            "reviews": [{"author": "Asel F.", "rating": 5, "body": "Heavy in the right way. The hood covers my ears properly."}]
        },
        {
            "id": "trail-sock-3pack",
            "name": "Trail Sock 3-Pack",
            "category_id": "recovery",
            "price_lkr": 3900,
            "short_desc": "Recovery · Cushioned, 3 pairs",
            "description": "Three pairs, three heights. A cuff that does not roll, a heel that does not slip, and a merino blend that does not smell after a long day on the trail.",
            "specs": {"material": "Merino / nylon", "height": "Crew", "cushioning": "Medium"},
            "badge": None,
            "featured": False,
            "created_at": date(2024, 6, 30),
            "colors": [{"name": "Ink", "hex": "#0F1A1C"}],
            "sizes": [{"label": "S", "in_stock": True}, {"label": "M", "in_stock": True}, {"label": "L", "in_stock": True}],
            "images": [{"src": "img/products/trail-sock-3pack.jpeg", "alt": "Trail Sock 3-Pack — set"}],
            "reviews": [{"author": "Dilshan M.", "rating": 5, "body": "Merino blend means two-day hikes are fine. No smell."}]
        }
    ]

    for p_data in products:
        product = Product(
            id=p_data["id"],
            name=p_data["name"],
            category_id=p_data["category_id"],
            price_lkr=p_data["price_lkr"],
            short_desc=p_data["short_desc"],
            description=p_data["description"],
            specs=p_data["specs"],
            badge=p_data["badge"],
            featured=p_data["featured"],
            created_at=p_data["created_at"]
        )
        
        # Add relationships
        for i, c in enumerate(p_data["colors"]):
            product.colors.append(ProductColor(name=c["name"], hex=c["hex"], sort_order=i))
        for i, s in enumerate(p_data["sizes"]):
            product.sizes.append(ProductSize(label=s["label"], in_stock=s["in_stock"], sort_order=i))
        for i, img in enumerate(p_data["images"]):
            product.images.append(ProductImage(src=img["src"], alt=img["alt"], sort_order=i))
        for r in p_data["reviews"]:
            product.reviews.append(Review(author=r["author"], rating=r["rating"], body=r["body"]))
            
        db.add(product)

    db.commit()
    print("✅ Database seeded successfully with 10 products!")

if __name__ == "__main__":
    seed_data()