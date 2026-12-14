from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import products, contact

app = FastAPI(title="Monsoon API", version="1.0")

origins = [
    "https://monsoon-sportswear.netlify.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router, prefix="/api")
app.include_router(contact.router, prefix="/api")

@app.get("/")
def health_check():
    return {"status": "ok"}