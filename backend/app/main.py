from fastapi import FastAPI
from . import db, api
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.include_router(api.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    db.init_db()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Applause backend!"} 