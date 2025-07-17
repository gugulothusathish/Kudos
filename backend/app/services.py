from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .models import User, Applause

APPLAUSE_PER_WEEK = 3

def get_applause_given_this_week(db: Session, user_id: int) -> int:
    now = datetime.utcnow()
    start_of_week = now - timedelta(days=now.weekday())
    return db.query(Applause).filter(
        Applause.giver_id == user_id,
        Applause.created_at >= start_of_week
    ).count()

def can_give_applause(db: Session, user_id: int) -> bool:
    return get_applause_given_this_week(db, user_id) < APPLAUSE_PER_WEEK

def give_applause(db: Session, giver_id: int, receiver_id: int, message: str):
    if not can_give_applause(db, giver_id):
        raise Exception("Weekly applause limit reached.")
    applause = Applause(giver_id=giver_id, receiver_id=receiver_id, message=message)
    db.add(applause)
    db.commit()
    db.refresh(applause)
    return applause 