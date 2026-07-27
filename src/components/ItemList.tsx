import { useMemo } from "react";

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
}: Props) {
  const isOver =
    dropTargetId === listId || items.some((item) => item.id === dropTargetId);

  const displayedItems = useMemo(() => {
    if (ordered) return items;

    return [...items].sort((a, b) => a.title.localeCompare(b.title));
  }, [items, ordered]);

  return (
    <div
      style={{
        ...styles.container,
        ...(isOver ? styles.containerOver : null),
      }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOverList(listId);
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDrop();
      }}
    >
      <h2 style={styles.title}>{title}</h2>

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
        />
      ))}

      {displayedItems.length === 0 && (
        <div style={styles.empty}>Drop items here</div>
      )}
    </div>
  );
}

export default ItemList;

const styles = {
  container: {
    width: "50%",
    margin: "20px",
    minHeight: "400px",
    padding: "20px",
    background: "var(--code-bg)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    boxShadow: "var(--shadow)",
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
  },

  empty: {
    color: "var(--text)",
    opacity: 0.7,
    fontStyle: "italic",
    padding: "20px",
    border: "1px dashed var(--border)",
    borderRadius: "8px",
  },
} as const;
