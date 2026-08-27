import sys
from pathlib import Path

# Ensure backend folder is in Python path
sys.path.append(str(Path(__file__).resolve().parent.parent))

from app.database import engine, Base
import app.models  # Import models so Base registers all tables


def init_db():
    print("Creating database tables in PostgreSQL...")
    try:
        Base.metadata.create_all(bind=engine)
        print("Successfully created all database tables!")
    except Exception as e:
        print(f"Error creating tables: {e}")


if __name__ == "__main__":
    init_db()