"""
AksharaTantra Python API (Vercel serverless function: api/main.py)

How it's reached
  On Vercel : https://<your-domain>/api/main/...  → vercel.json rewrite → this file
  Locally   : uvicorn on http://127.0.0.1:8000/api/main/...
  Both      : interactive docs at /api/main/docs

Every route lives under /api/main, because Vercel passes the original
request path to this function.

Files in this folder
  main.py        this entry point (Vercel deploys it as a function)
  _employees.py  staff directory endpoints
  _rag.py        document Q&A for the Document Upload page (stateless)
  The leading "_" stops Vercel from deploying those as separate functions.

Run locally (PowerShell, from the project root):
  pip install -r requirements.txt
  $env:DATABASE_URL="<Neon pooled connection string>"
  $env:API_KEY="local-test-key"
  cd api
  uvicorn main:app --reload --port 8000
  open http://127.0.0.1:8000/api/main/docs
"""

import logging
import os
import sys

import psycopg
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Make sibling files (_employees.py) importable on Vercel and locally
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from _employees import router as employees_router  # noqa: E402
from _rag import router as rag_router  # noqa: E402

log = logging.getLogger("aksharatantra.api")

PREFIX = "/api/main"

app = FastAPI(
    title="AksharaTantra API",
    version="1.0.0",
    docs_url=f"{PREFIX}/docs",
    openapi_url=f"{PREFIX}/openapi.json",
)

# The browser goes through the Next.js proxy (server to server), so CORS only
# matters if a page ever calls this API directly.
allowed = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed,
    allow_methods=["GET", "POST"],
    allow_headers=["X-Api-Key", "Content-Type"],
)

# /api/main/employees, /api/main/employees/stats, /anomalies, /health
app.include_router(employees_router, prefix=PREFIX)
# /api/main/rag/ingest, /api/main/rag/search
app.include_router(rag_router, prefix=PREFIX)


# Every error answers in JSON with a "detail" the page can show. Without these,
# a database problem crashed the function and Vercel sent plain text, so the
# staff page could only say "Request failed (500)".
@app.exception_handler(psycopg.OperationalError)
async def database_unreachable(request: Request, exc: psycopg.OperationalError):
    log.error("database unreachable on %s: %s", request.url.path, str(exc).splitlines()[0] if str(exc) else exc)
    return JSONResponse(
        status_code=503,
        content={
            "detail": "The employee database is not reachable right now. "
            "If it was asleep, try again in a few seconds. Otherwise check the Neon project "
            "(suspended, over the free limit, or a changed DATABASE_URL)."
        },
    )


@app.exception_handler(psycopg.Error)
async def database_error(request: Request, exc: psycopg.Error):
    log.error("database error on %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={"detail": "The employee database returned an error. Is the employees table and staff_directory view created?"},
    )


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception):
    log.exception("unexpected error on %s", request.url.path)
    return JSONResponse(status_code=500, content={"detail": f"Unexpected server error ({type(exc).__name__})."})


@app.get(PREFIX)
def root():
    return {
        "service": "aksharatantra-api",
        "docs": f"{PREFIX}/docs",
        "health": f"{PREFIX}/employees/health",
        "rag": [f"{PREFIX}/rag/ingest", f"{PREFIX}/rag/search"],
    }