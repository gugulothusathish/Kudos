from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password = Column(String)  # plaintext for demo
    applause_given = relationship("Applause", back_populates="giver", foreign_keys='Applause.giver_id')
    applause_received = relationship("Applause", back_populates="receiver", foreign_keys='Applause.receiver_id')

class Applause(Base):
    __tablename__ = "applause"
    id = Column(Integer, primary_key=True, index=True)
    giver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    message = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    giver = relationship("User", back_populates="applause_given", foreign_keys=[giver_id])
    receiver = relationship("User", back_populates="applause_received", foreign_keys=[receiver_id]) 