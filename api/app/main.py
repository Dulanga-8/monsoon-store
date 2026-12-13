from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import products, contact # <-- ADD contact HERE

app = FastAPI(title="Monsoon API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router, prefix="/api")
app.include_router(contact.router, prefix="/api") # <-- ADD THIS LINE

@app.get("/")
def health_check():
    return {"status": "ok"}