"""Supabase database client initialization"""
import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "")

_client: Client | None = None
_client_error: str | None = None

if not SUPABASE_URL or not SUPABASE_KEY:
    _client_error = "SUPABASE_URL and SUPABASE_KEY must be set in .env"
else:
    try:
        _client = create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception as e:
        _client_error = str(e)


def get_supabase() -> Client:
    if _client is None:
        raise RuntimeError(_client_error or "Supabase client not initialized")
    return _client
