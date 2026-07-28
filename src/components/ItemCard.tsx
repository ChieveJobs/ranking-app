import { useState } from "react";
import type { Item } from "../types";

type Props = {
  item: Item;
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: (id: Item["id"]) => void;
  onDragOverItem: (id: Item["id"]) => void;
  onDrop: () => void;
  ordered: boolean;
  onRename: (id: Item["id"], title: string) => void;
  onDelete: (id: Item["id"]) => void;
  editable: boolean;
};

function ItemCard({
  item,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOverItem,
  onDrop,
  ordered,
  onRename,
  onDelete,
  editable,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(item.title);

  function saveRename() {
    const trimmed = value.trim();

    if (trimmed && trimmed !== item.title) {
      onRename(item.id, trimmed);
    }

    setEditing(false);
  }

  function cancelRename() {
    setValue(item.title);
    setEditing(false);
  }

  return (
    <div
      data-item-id={item.id}
      onPointerDown={() => {
        if (!editing) onDragStart(item.id);
      }}
      onPointerMove={() => {
        if (!editing) onDragOverItem(item.id);
      }}
      onPointerUp={() => {
        if (!editing) onDrop();
      }}
      style={{
        ...styles.card,
        ...(isDropTarget ? styles.cardOver : {}),
        ...(isDragging ? styles.cardDragging : {}),
      }}
    >
      {ordered && <span style={styles.rank}>{item.rank + 1}:</span>}

      {editing ? (
        <>
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            style={styles.input}
          />

          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={saveRename}
            style={styles.acceptButton}
          >
            ✓
          </button>

          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={cancelRename}
            style={styles.cancelButton}
          >
            ✕
          </button>
        </>
      ) : (
        <>
          <span style={styles.title}>{item.title}</span>

          {editable && (
            <div style={styles.actions}>
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setEditing(true)}
                style={styles.editButton}
              >
                ✏️
              </button>

              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  if (window.confirm(`Delete "${item.title}"?`)) {
                    onDelete(item.id);
                  }
                }}
                style={styles.deleteButton}
              >
                🗑️
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ItemCard;

const styles = {
  card: {
    display: "flex",
    alignItems: "center",
    background: "var(--bg)",
    border: "1px solid",
    borderColor: "var(--border)",
    borderRadius: "10px",
    padding: "12px 14px",
    marginBottom: "8px",
    color: "var(--text-h)",
    cursor: "grab",
    userSelect: "none",
    touchAction: "none",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
  },

  cardOver: {
    borderColor: "var(--accent)",
    background: "var(--accent-bg)",
  },

  cardDragging: {
    opacity: 0.45,
  },

  rank: {
    flexShrink: 0,
    minWidth: "32px",
    color: "var(--accent)",
    fontWeight: 600,
  },

  title: {
    flex: 1,
  },

  input: {
    flex: 1,
    background: "var(--bg)",
    color: "var(--text-h)",
    border: "1px solid var(--accent)",
    borderRadius: "6px",
    padding: "6px 8px",
    fontSize: "inherit",
  },

  editButton: {
    marginLeft: "auto",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "16px",
    padding: "6px",
  },

  acceptButton: {
    border: "none",
    background: "transparent",
    color: "green",
    cursor: "pointer",
    fontSize: "20px",
    padding: "6px",
  },

  cancelButton: {
    border: "none",
    background: "transparent",
    color: "red",
    cursor: "pointer",
    fontSize: "18px",
    padding: "6px",
  },
  actions: {
    display: "flex",
    gap: "20px",
    marginLeft: "auto",
  },

  deleteButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "16px",
    padding: "6px",
    color: "#d32f2f",
  },
} as const;
