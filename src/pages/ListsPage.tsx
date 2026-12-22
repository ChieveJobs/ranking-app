// pages/ListsHome.tsx
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { fetchLists, createList, deleteList } from "../api/lists";
import type { RankingList } from "../api/lists";
import { useAuth } from "../context/AuthContext";

function ListsPage() {
  const { user } = useAuth();

  const [lists, setLists] = useState<RankingList[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) loadLists();
  }, [user]);

  useEffect(() => {
    if (isModalOpen) {
      inputRef.current?.focus();
    }
  }, [isModalOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
    }

    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isModalOpen]);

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

  function openModal() {
    setNewName("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setNewName("");
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();

    const trimmed = newName.trim();

    if (!trimmed || !user || creating) return;

    setCreating(true);

    try {
      const list = await createList(user.id, trimmed);
      setLists((prev) => [...prev, list]);
      closeModal();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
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
    return (
      <main style={styles.main}>
        <div style={styles.loadingRow}>
          <span style={styles.loadingDot} />
          <span>Loading your lists…</span>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.main}>
      <style>{scopedCss}</style>

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>My Lists</h1>
          <p style={styles.subtitle}>
            {lists.length === 0
              ? "Nothing ranked yet"
              : `${lists.length} list${lists.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <button
          onClick={openModal}
          className='lp-add-btn'
          aria-label='Create new list'
          title='Create new list'
        >
          <svg width='18' height='18' viewBox='0 0 24 24' fill='none'>
            <path
              d='M12 5v14M5 12h14'
              stroke='currentColor'
              strokeWidth='2.5'
              strokeLinecap='round'
            />
          </svg>
        </button>
      </div>

      {lists.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyTitle}>No lists yet</p>
          <p style={styles.emptyBody}>Create one to start ranking.</p>
        </div>
      ) : (
        <ol style={styles.list}>
          {lists.map((list, index) => (
            <li key={list.id} className='lp-row' style={styles.row}>
              <span style={styles.rank}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <Link to={`/app/lists/${list.id}`} style={styles.rowLink}>
                {list.name}
              </Link>

              <button
                onClick={() => handleDelete(list.id)}
                className='lp-delete-btn'
                aria-label={`Delete ${list.name}`}
                title='Delete list'
              >
                <svg width='16' height='16' viewBox='0 0 24 24' fill='none'>
                  <path
                    d='M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13'
                    stroke='currentColor'
                    strokeWidth='1.75'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      )}

      {isModalOpen && (
        <div className='lp-overlay' style={styles.overlay} onClick={closeModal}>
          <div
            className='lp-modal'
            style={styles.modal}
            onClick={(e) => e.stopPropagation()}
            role='dialog'
            aria-modal='true'
            aria-labelledby='create-list-heading'
          >
            <h2 id='create-list-heading' style={styles.modalTitle}>
              New list
            </h2>
            <p style={styles.modalSubtitle}>
              Give it a name you'll recognize later.
            </p>

            <form onSubmit={handleCreate}>
              <input
                ref={inputRef}
                placeholder='e.g. Best pizza toppings'
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={styles.input}
                className='lp-input'
              />

              <div style={styles.modalActions}>
                <button
                  type='button'
                  onClick={closeModal}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={!newName.trim() || creating}
                  style={styles.createButton}
                  className='lp-create-btn'
                >
                  {creating ? "Creating…" : "Create list"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ListsPage;

const scopedCss = `
  .lp-add-btn {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    border: 1px solid var(--accent);
    background: var(--accent-bg);
    color: var(--accent);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.15s ease, background 0.15s ease;
  }
  .lp-add-btn:hover {
    transform: translateY(-1px);
    background: var(--accent);
    color: var(--bg);
  }
  .lp-add-btn:active {
    transform: translateY(0);
  }

  .lp-row {
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .lp-row:hover {
    border-color: var(--accent);
    background: var(--accent-bg);
  }

  .lp-delete-btn {
    opacity: 0;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--text-h);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
  }
  .lp-row:hover .lp-delete-btn {
    opacity: 1;
  }
  .lp-delete-btn:hover {
    background: rgba(217, 99, 107, 0.12);
    color: #d9636b;
  }

  .lp-input:focus {
    outline: none;
    border-color: var(--accent) !important;
  }

  .lp-create-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .lp-create-btn:not(:disabled):hover {
    filter: brightness(1.08);
  }

  .lp-overlay {
    animation: lp-fade-in 0.12s ease;
  }
  .lp-modal {
    animation: lp-rise-in 0.16s cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  @keyframes lp-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes lp-rise-in {
    from { opacity: 0; transform: translateY(8px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    .lp-add-btn, .lp-row, .lp-delete-btn, .lp-overlay, .lp-modal {
      animation: none !important;
      transition: none !important;
    }
  }
`;

const styles = {
  main: {
    flex: 1,
    width: "100%",
    padding: "32px 24px",
    maxWidth: "640px",
    margin: "0 auto",
  },

  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "28px",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    color: "var(--text-h)",
  },

  subtitle: {
    margin: "4px 0 0",
    fontSize: "14px",
    color: "var(--text-h)",
    opacity: 0.6,
  },

  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
  },

  row: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "14px 16px",
    borderRadius: "10px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
  },

  rank: {
    fontFamily:
      "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--accent)",
    letterSpacing: "0.05em",
    minWidth: "24px",
  },

  rowLink: {
    flex: 1,
    fontSize: "16px",
    fontWeight: 500,
    color: "var(--text-h)",
    textDecoration: "none",
  },

  empty: {
    padding: "48px 24px",
    textAlign: "center" as const,
    border: "1px dashed var(--border)",
    borderRadius: "12px",
  },

  emptyTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: 600,
    color: "var(--text-h)",
  },

  emptyBody: {
    margin: "6px 0 0",
    fontSize: "14px",
    color: "var(--text-h)",
    opacity: 0.6,
  },

  loadingRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "40px 0",
    color: "var(--text-h)",
    opacity: 0.7,
    fontSize: "14px",
  },

  loadingDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "var(--accent)",
  },

  overlay: {
    position: "fixed" as const,
    inset: 0,
    background: "rgba(0, 0, 0, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    padding: "16px",
  },

  modal: {
    background: "var(--bg)",
    borderRadius: "14px",
    border: "1px solid var(--border)",
    padding: "28px",
    width: "360px",
    maxWidth: "100%",
    boxShadow: "var(--shadow)",
  },

  modalTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: 700,
    color: "var(--text-h)",
  },

  modalSubtitle: {
    margin: "4px 0 20px",
    fontSize: "14px",
    color: "var(--text-h)",
    opacity: 0.6,
  },

  input: {
    width: "100%",
    padding: "12px 14px",
    fontSize: "16px",
    borderRadius: "9px",
    border: "1px solid var(--border)",
    boxSizing: "border-box" as const,
    background: "transparent",
    color: "var(--text-h)",
  },

  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "22px",
  },

  cancelButton: {
    padding: "9px 16px",
    fontSize: "14px",
    fontWeight: 500,
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "transparent",
    color: "var(--text-h)",
    cursor: "pointer",
  },

  createButton: {
    padding: "9px 18px",
    fontSize: "14px",
    fontWeight: 600,
    borderRadius: "8px",
    border: "1px solid var(--accent)",
    background: "var(--accent)",
    color: "var(--bg)",
    cursor: "pointer",
  },
} as const;
