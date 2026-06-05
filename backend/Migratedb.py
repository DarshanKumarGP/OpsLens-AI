import sqlite3
import os

DB_PATH = "./opslens.db"

if not os.path.exists(DB_PATH):
    print("No existing database found — nothing to migrate.")
    print("The new columns will be created automatically when you start the server.")
else:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Check existing columns
    cursor.execute("PRAGMA table_info(documents)")
    existing = {row[1] for row in cursor.fetchall()}
    print(f"Existing columns: {existing}")

    added = []

    if "field_confidence" not in existing:
        cursor.execute("ALTER TABLE documents ADD COLUMN field_confidence TEXT")
        added.append("field_confidence")

    if "validation_errors" not in existing:
        cursor.execute("ALTER TABLE documents ADD COLUMN validation_errors TEXT")
        added.append("validation_errors")

    conn.commit()
    conn.close()

    if added:
        print(f"Migration complete. Added columns: {added}")
    else:
        print("No migration needed — columns already exist.")