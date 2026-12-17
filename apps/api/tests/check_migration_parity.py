"""Compare migration-created schema vs model-created schema (parity check)."""
import sqlite3
import sys

mig = sqlite3.connect("migrate_check.db")
mig_tables = sorted(r[0] for r in mig.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name != 'alembic_version'"))

# Fresh DB via create_all
import os

os.environ["INVITESTUDIO_DATABASE_URL"] = "sqlite:///./parity_check.db"
if os.path.exists("parity_check.db"):
    os.remove("parity_check.db")
from app.db import init_db

init_db()
ca = sqlite3.connect("parity_check.db")
ca_tables = sorted(r[0] for r in ca.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"))

print("migration tables:", mig_tables)
print("create_all tables:", ca_tables)
missing_in_migration = [t for t in ca_tables if t not in mig_tables]
extra_in_migration = [t for t in mig_tables if t not in ca_tables]
print("missing in migration:", missing_in_migration)
print("extra in migration:", extra_in_migration)
sys.exit(1 if (missing_in_migration or extra_in_migration) else 0)
