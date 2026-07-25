import { useState, useEffect } from "react";
import { getNotes, createNote, updateNote, deleteNote } from "./api";
import { isLoggedIn, logout } from "./auth";
import NoteForm from "./NoteForm";
import NoteList from "./NoteList";
import LoginForm from "./LoginForm";

function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loggedIn) loadNotes();
  }, [loggedIn]);

  const loadNotes = async () => {
    try {
      const data = await getNotes();
      setNotes(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (noteData) => {
    try {
      if (editingNote) {
        const updated = await updateNote(editingNote.id, noteData);
        setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));
        setEditingNote(null);
      } else {
        const created = await createNote(noteData);
        setNotes([...notes, created]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes(notes.filter((n) => n.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    setNotes([]);
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return <LoginForm onLoginSuccess={() => setLoggedIn(true)} />;
  }

  return (
    <div style={{ maxWidth: "500px", margin: "2rem auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Notes</h1>
        <button onClick={handleLogout}>Log Out</button>
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <NoteForm
        onSubmit={handleSubmit}
        editingNote={editingNote}
        onCancel={() => setEditingNote(null)}
      />
      <NoteList notes={notes} onEdit={setEditingNote} onDelete={handleDelete} />
    </div>
  );
}

export default App;