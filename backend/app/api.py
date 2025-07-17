from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from . import models, schemas, services, db
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from typing import List
from faker import Faker
import random
from datetime import datetime, timedelta

router = APIRouter()
security = HTTPBasic()

# Dependency to get DB session
def get_db():
    database = db.SessionLocal()
    try:
        yield database
    finally:
        database.close()

# Simple in-memory session for demo
auth_sessions = {}

def get_current_user(credentials: HTTPBasicCredentials = Depends(security), database: Session = Depends(get_db)):
    user = database.query(models.User).filter(models.User.username == credentials.username).first()
    if not user or user.password != credentials.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user

@router.post("/login", response_model=schemas.UserRead)
def login(credentials: HTTPBasicCredentials = Depends(security), database: Session = Depends(get_db)):
    user = database.query(models.User).filter(models.User.username == credentials.username).first()
    if not user or user.password != credentials.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return user

@router.post("/register", response_model=schemas.UserRead)
def register(
    username: str = Body(...),
    password: str = Body(...),
    database: Session = Depends(get_db)
):
    if database.query(models.User).filter(models.User.username == username).first():
        raise HTTPException(status_code=400, detail="Username already exists")
    user = models.User(username=username, password=password)
    database.add(user)
    database.commit()
    database.refresh(user)
    return user

@router.get("/me", response_model=schemas.UserRead)
def get_me(user: models.User = Depends(get_current_user)):
    return user

@router.get("/users", response_model=List[schemas.UserRead])
def list_users(user: models.User = Depends(get_current_user), database: Session = Depends(get_db)):
    return database.query(models.User).filter(models.User.id != user.id).all()

@router.get("/applause/received", response_model=List[schemas.ApplauseRead])
def applause_received(user: models.User = Depends(get_current_user), database: Session = Depends(get_db)):
    return database.query(models.Applause).filter(models.Applause.receiver_id == user.id).all()

@router.get("/applause/given", response_model=List[schemas.ApplauseRead])
def applause_given(user: models.User = Depends(get_current_user), database: Session = Depends(get_db)):
    now = datetime.utcnow()
    start_of_week = now - timedelta(days=now.weekday())
    return database.query(models.Applause).filter(
        models.Applause.giver_id == user.id,
        models.Applause.created_at >= start_of_week
    ).all()

@router.post("/applause/give", response_model=schemas.ApplauseRead)
def give_applause(applause: schemas.ApplauseCreate, user: models.User = Depends(get_current_user), database: Session = Depends(get_db)):
    if applause.receiver_id == user.id:
        raise HTTPException(status_code=400, detail="Cannot give applause to yourself.")
    try:
        return services.give_applause(database, user.id, applause.receiver_id, applause.message)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/fixtures/generate")
def generate_fixtures(database: Session = Depends(get_db)):
    # Clear existing data
    database.query(models.Applause).delete()
    database.query(models.User).delete()
    database.commit()
    fake = Faker()
    users = []
    for _ in range(10):
        user = models.User(
            username=fake.user_name(),
            password="password"
        )
        users.append(user)
    database.add_all(users)
    database.commit()
    # Random applause
    for _ in range(15):
        giver = random.choice(users)
        receiver = random.choice([u for u in users if u.id != giver.id])
        applause = models.Applause(
            giver_id=giver.id,
            receiver_id=receiver.id,
            message=fake.sentence(),
            created_at=fake.date_time_this_year()
        )
        database.add(applause)
    database.commit()
    return {"message": "Demo data generated."} 