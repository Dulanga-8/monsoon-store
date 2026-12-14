# ==========================================================================
# MONSOON — db.py
# Sets up the SQLAlchemy engine and database session.
# ==========================================================================

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Load the .env file (for local development)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is missing. Check your .env file or hosting settings.")

# FIX: Force SQLAlchemy to use psycopg2, even if the hosting provider gives a plain 'postgresql://' URL
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
elif DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)

# Create the engine.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# Create a session factory. 
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

# Dependency to get a DB session per request.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()