export default function NoteList({ notes, onEdit, onDelete }) {
  if (notes.length === 0) {
    return <p>No notes yet. Add one above.</p>;
  }

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {notes.map((note) => (
        <li
          key={note.id}
          style={{
            border: "1px solid #ccc",
            borderRadius: "6px",
            padding: "0.75rem",
            marginBottom: "0.5rem",
          }}
        >
          <h3 style={{ margin: "0 0 0.25rem 0" }}>{note.title}</h3>
          <p style={{ margin: "0 0 0.5rem 0" }}>{note.content}</p>
          <button onClick={() => onEdit(note)}>Edit</button>
          <button onClick={() => onDelete(note.id)} style={{ marginLeft: "0.5rem" }}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}