import { useMemo, useState } from "react";

import ItemCard from "./ItemCard";
import type { Item } from "../types";

type Props = {
  title: string;
  items: Item[];
  statusId: "available" | "ranked";
  draggedId: Item["id"] | null;
  dropTargetId: Item["id"] | string | null;
  onDragStart: (id: Item["id"]) => void;
  onDragOverItem: (id: Item["id"]) => void;
  onDragOverList: (statusId: "available" | "ranked") => void;
  onDrop: () => void;
  ordered: boolean;
  addable: boolean;
  searchable: boolean;
  onAdd: (title: string) => void;
  onRename: (id: Item["id"], title: string) => void; // add this
  onDelete: (id: Item["id"]) => void; // add this
  editable: boolean;
  searchTerm: string;
  onSearchChange: (value: string) => void;
};

function ItemList({
  title,
  items,
  statusId,
  draggedId,
  dropTargetId,
  onDragStart,
  onDragOverItem,
  onDragOverList,
  onDrop,
  ordered,
  addable,
  searchable,
  onAdd,
  onRename, // add thise
  onDelete,
  editable,
  searchTerm,
  onSearchChange,
}: Props) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  function addItem() {
    const trimmed = newTitle.trim();

    if (!trimmed) return;

    onAdd(trimmed);
    setNewTitle("");
    setAdding(false);
  }

  const isOver =
    dropTargetId === statusId || items.some((item) => item.id === dropTargetId);

  const displayedItems = useMemo(() => {
    let result = items;

    if (searchable && searchTerm.trim()) {
      result = result.filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (!ordered) {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [items, ordered, searchable, searchTerm]);

  return (
    <div
      data-list-id={statusId}
      style={{
        ...styles.container,
        ...(isOver ? styles.containerOver : {}),
      }}
      onPointerMove={() => onDragOverList(statusId)}
      onPointerUp={() => onDrop()}
    >
      <h2 style={styles.title}>{title}</h2>

      {searchable && (
        <>
          {addable &&
            (adding ? (
              <div style={styles.addRow}>
                <input
                  autoFocus
                  placeholder='Game title...'
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addItem();
                    if (e.key === "Escape") {
                      setAdding(false);
                      setNewTitle("");
                    }
                  }}
                  style={styles.search}
                />

                <button style={styles.acceptButton} onClick={addItem}>
                  ✓
                </button>

                <button
                  style={styles.cancelButton}
                  onClick={() => {
                    setAdding(false);
                    setNewTitle("");
                  }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <button style={styles.addButton} onClick={() => setAdding(true)}>
                ➕ Add Game
              </button>
            ))}

          <div style={styles.searchContainer}>
            <input
              placeholder='Search...'
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              style={styles.search}
            />

            {searchTerm && (
              <button
                onClick={() => onSearchChange("")}
                style={styles.clearButton}
              >
                ✕
              </button>
            )}
          </div>
        </>
      )}

      <div style={styles.listBody}>
        {displayedItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            isDragging={draggedId === item.id}
            isDropTarget={dropTargetId === item.id}
            onDragStart={onDragStart}
            onDragOverItem={onDragOverItem}
            onDrop={onDrop}
            ordered={ordered}
            onRename={onRename}
            onDelete={onDelete}
            editable={editable}
          />
        ))}

        {displayedItems.length === 0 && (
          <div data-list-id={statusId} style={styles.empty}>
            Drop items here
          </div>
        )}
      </div>
    </div>
  );
}

export default ItemList;

const styles = {
  container: {
    width: "40%",
    minWidth: "300px",
    height: "80vh",
    display: "flex",
    flexDirection: "column" as const,
    margin: "20px",
    padding: "20px",
    paddingRight: "8px", // reserve space for scrolling
    background: "var(--code-bg)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
    overflow: "hidden",
    transition: "all 0.2s ease",
  },

  containerOver: {
    background: "var(--accent-bg)",
    border: "1px solid var(--accent-border)",
  },

  title: {
    marginTop: 0,
    marginBottom: "16px",
    color: "var(--text-h)",
    flexShrink: 0,
  },

  search: {
    width: "100%",
    boxSizing: "border-box" as const,
    padding: "10px 36px 10px 10px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
  },

  listBody: {
    flex: 1,
    overflowY: "auto" as const,
    overflowX: "hidden" as const,
    WebkitOverflowScrolling: "touch" as const,
    touchAction: "pan-y" as const,
    paddingRight: "100px", // dedicated scroll area
    marginRight: "-4px", // keeps visual alignment
  },

  empty: {
    minHeight: "100px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--text)",
    opacity: 0.7,
    fontStyle: "italic",
    padding: "20px",
    border: "1px dashed var(--border)",
    borderRadius: "8px",
  },
  addButton: {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    fontWeight: 600,
    cursor: "pointer",
  },

  addRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "12px",
  },

  acceptButton: {
    border: "none",
    background: "transparent",
    color: "green",
    fontSize: "20px",
    cursor: "pointer",
  },

  cancelButton: {
    border: "none",
    background: "transparent",
    color: "red",
    fontSize: "20px",
    cursor: "pointer",
  },
  searchContainer: {
    position: "relative" as const,
    marginBottom: "12px",
  },

  clearButton: {
    position: "absolute" as const,
    right: "8px",
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    background: "transparent",
    color: "var(--text)",
    cursor: "pointer",
    fontSize: "16px",
    padding: "4px",
    opacity: 0.7,
  },
} as const;
