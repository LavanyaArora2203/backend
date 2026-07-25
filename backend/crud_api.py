from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from models import get_db, NoteDB, UserDB
from schemas import NoteCreate, NoteResponse, UserCreate, UserResponse, Token
from auth import hash_password, verify_password, create_access_token
from dependencies import get_current_user

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Auth routes ---
@app.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(UserDB).filter(UserDB.username == user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken")
    new_user = UserDB(username=user.username, hashed_password=hash_password(user.password))
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(UserDB).filter(UserDB.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = create_access_token({"sub": user.username})
    return Token(access_token=token)


# --- Note routes (all protected) ---
@app.get("/notes", response_model=list[NoteResponse])
def list_notes(db: Session = Depends(get_db), user: UserDB = Depends(get_current_user)):
    return db.query(NoteDB).filter(NoteDB.owner_username == user.username).all()


@app.post("/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(note: NoteCreate, db: Session = Depends(get_db), user: UserDB = Depends(get_current_user)):
    new_note = NoteDB(title=note.title, content=note.content, owner_username=user.username)
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note


@app.get("/notes/{note_id}", response_model=NoteResponse)
def get_note(note_id: int, db: Session = Depends(get_db), user: UserDB = Depends(get_current_user)):
    note = db.query(NoteDB).filter(NoteDB.id == note_id, NoteDB.owner_username == user.username).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


@app.put("/notes/{note_id}", response_model=NoteResponse)
def update_note(note_id: int, updated: NoteCreate, db: Session = Depends(get_db), user: UserDB = Depends(get_current_user)):
    note = db.query(NoteDB).filter(NoteDB.id == note_id, NoteDB.owner_username == user.username).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    note.title = updated.title
    note.content = updated.content
    db.commit()
    db.refresh(note)
    return note


@app.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db), user: UserDB = Depends(get_current_user)):
    note = db.query(NoteDB).filter(NoteDB.id == note_id, NoteDB.owner_username == user.username).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"deleted": note_id}