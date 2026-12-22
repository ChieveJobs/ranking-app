import { useState } from "react";
import type { Item } from "../types";

type Props = {
  item: Item;
  isDragging: boolean;
  isDropTarget: boolean;
  dropPosition: "before" | "after" | null;
  onDragStart: (id: Item["id"], e: React.PointerEvent) => void;
  ordered: boolean;
  onRename: (id: Item["id"], title: string) => void;
  onDelete: (id: Item["id"]) => void;
  editable: boolean;
};

function ItemCard({
  item,
  isDragging,
  isDropTarget,
  dropPosition,
  onDragStart,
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
      className={`item-card${isDragging ? " is-dragging" : ""}`}
      data-item-id={item.id}
      onPointerDown={(e) => {
        if (!editing) onDragStart(item.id, e);
      }}
      style={{
        ...styles.card,
        ...(isDropTarget ? styles.cardOver : {}),
        ...(isDropTarget && dropPosition === "before"
          ? styles.dropBefore
          : {}),
        ...(isDropTarget && dropPosition === "after" ? styles.dropAfter : {}),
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
            <div className='card-actions' style={styles.actions}>
              <button
                className='card-action-btn'
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setEditing(true)}
                style={styles.editButton}
                aria-label={`Edit ${item.title}`}
              >
                ✏️
              </button>

              <button
                className='card-action-btn delete'
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => {
                  if (window.confirm(`Delete "${item.title}"?`)) {
                    onDelete(item.id);
                  }
                }}
                style={styles.deleteButton}
                aria-label={`Delete ${item.title}`}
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
    gap: "10px",
    background: "var(--bg)",
    border: "1px solid",
    borderColor: "var(--border)",
    borderRadius: "10px",
    padding: "11px 12px",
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

  // Accent line on the edge the dragged item will land on.
  dropBefore: {
    boxShadow: "0 -3px 0 var(--accent), 0 1px 2px rgba(0,0,0,0.05)",
  },

  dropAfter: {
    boxShadow: "0 3px 0 var(--accent), 0 1px 2px rgba(0,0,0,0.05)",
  },

  cardDragging: {
    opacity: 0.45,
    cursor: "grabbing",
  },

  rank: {
    flexShrink: 0,
    minWidth: "34px",
    padding: "2px 7px",
    borderRadius: "999px",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    fontWeight: 700,
    fontSize: "13px",
    textAlign: "center" as const,
  },

  title: {
    flex: 1,
    minWidth: 0,
    overflowWrap: "anywhere" as const,
  },

  input: {
    flex: 1,
    minWidth: 0,
    background: "var(--bg)",
    color: "var(--text-h)",
    border: "1px solid var(--accent)",
    borderRadius: "6px",
    padding: "6px 8px",
    fontSize: "inherit",
  },

  editButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "15px",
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
    gap: "2px",
    marginLeft: "auto",
    flexShrink: 0,
  },

  deleteButton: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "15px",
    padding: "6px",
    color: "var(--text)",
  },
} as const;
