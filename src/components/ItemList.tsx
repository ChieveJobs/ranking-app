import { useMemo, useState } from "react";

import ItemCard from "./ItemCard";
import type { Item } from "../types";

type Props = {
  title: string;
  items: Item[];
  listId: "available" | "ranked";
  draggedId: Item["id"] | null;
  dropTargetId: Item["id"] | string | null;
  onDragStart: (id: Item["id"]) => void;
  onDragOverItem: (id: Item["id"]) => void;
  onDragOverList: (listId: "available" | "ranked") => void;
  onDrop: () => void;
  ordered: boolean;
  searchable: boolean;
  onRename: (id: Item["id"], title: string) => void; // add this
};

function ItemList({
  title,
  items,
  listId,
  draggedId,
  dropTargetId,
  onDragStart,
  onDragOverItem,
  onDragOverList,
  onDrop,
  ordered,
  searchable,
  onRename, // add this
}: Props) {
  const [search, setSearch] = useState("");

  const isOver =
    dropTargetId === listId || items.some((item) => item.id === dropTargetId);

  const displayedItems = useMemo(() => {
    let result = items;

    if (searchable && search.trim()) {
      result = result.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (!ordered) {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  }, [items, ordered, searchable, search]);

  return (
    <div
      data-list-id={listId}
      style={{
        ...styles.container,
        ...(isOver ? styles.containerOver : {}),
      }}
      onPointerMove={() => onDragOverList(listId)}
      onPointerUp={() => onDrop()}
    >
      <h2 style={styles.title}>{title}</h2>

      {searchable && (
        <input
          placeholder='Search...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />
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
          />
        ))}

        {displayedItems.length === 0 && (
          <div data-list-id={listId} style={styles.empty}>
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
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text)",
    flexShrink: 0,
  },

  listBody: {
    flex: 1,
    overflowY: "auto" as const,
    overflowX: "hidden" as const,
    WebkitOverflowScrolling: "touch" as const,
    touchAction: "pan-y" as const,
    paddingRight: "40px", // dedicated scroll area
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
} as const;
