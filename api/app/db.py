# ==========================================================================
# MONSOON — db.py
# Sets up the SQLAlchemy engine and database session.
# This is the bridge between FastAPI and your Docker Postgres container.
# ==========================================================================

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Load the .env file (which contains our database URL)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL environment variable is missing. Check your .env file.")

# Create the engine.
# pool_pre_ping=True ensures we don't hold onto dead connections if Docker restarts.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# Create a session factory. We will use this to talk to the DB.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for our models (which we will write next).
Base = declarative_base()

# Dependency to get a DB session per request.
# FastAPI will call this, hand it to the route, and close it automatically.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()