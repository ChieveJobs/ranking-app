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
};

function ItemCard({
  item,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOverItem,
  onDrop,
  ordered,
}: Props) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      draggable
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(item.id));
        e.dataTransfer.effectAllowed = "move";
        onDragStart(item.id);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOverItem(item.id);
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDrop();
      }}
      style={{
        ...styles.card,
        ...(isHovered ? styles.cardHover : {}),
        ...(isDropTarget ? styles.cardOver : {}),
        ...(isDragging ? styles.cardDragging : {}),
      }}
    >
      {ordered && <span style={styles.rank}>{item.rank + 1}:</span>}
      <span>{item.title}</span>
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
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    transition:
      "border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease",
  },

  cardHover: {
    borderColor: "var(--accent)",
    transform: "translateY(-2px)",
    boxShadow: "var(--shadow)",
  },

  cardOver: {
    borderColor: "var(--accent)",
    background: "var(--accent-bg)",
  },

  cardDragging: {
    opacity: 0.45,
    transform: "scale(0.98)",
  },

  rank: {
    flexShrink: 0,
    minWidth: "32px",
    textAlign: "left",
    color: "var(--accent)",
    fontWeight: 600,
  },
} as const;
