// pages/ListsHome.tsx
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { fetchLists, createList, deleteList } from "../api/lists";
import type { RankingList } from "../api/lists";
import { useAuth } from "../context/AuthContext";

function ListsPage() {
  const { user } = useAuth();

  const [lists, setLists] = useState<RankingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (user) loadLists();
  }, [user]);

  async function loadLists() {
    if (!user) return;

    setLoading(true);

    try {
      const data = await fetchLists(user.id);
      setLists(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();

    const trimmed = newName.trim();

    if (!trimmed || !user) return;

    try {
      const list = await createList(user.id, trimmed);
      setLists((prev) => [...prev, list]);
      setNewName("");
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this list and all its items?")) return;

    try {
      await deleteList(id);
      setLists((prev) => prev.filter((list) => list.id !== id));
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <main style={{ padding: "20px" }}>
      <h1>My Lists</h1>

      <form onSubmit={handleCreate} style={{ marginBottom: "20px" }}>
        <input
          placeholder='New list name...'
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type='submit'>Create</button>
      </form>

      {lists.length === 0 && <p>No lists yet. Create one above.</p>}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {lists.map((list) => (
          <li
            key={list.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "8px",
            }}
          >
            <Link to={`/app/lists/${list.id}`}>{list.name}</Link>
            <button onClick={() => handleDelete(list.id)}>🗑️</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default ListsPage;
