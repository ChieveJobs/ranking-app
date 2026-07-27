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
  return (
    <div
      data-item-id={item.id}
      onPointerDown={() => {
        onDragStart(item.id);
      }}
      onPointerMove={() => {
        onDragOverItem(item.id);
      }}
      onPointerUp={() => {
        onDrop();
      }}
      style={{
        ...styles.card,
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
    touchAction: "none",
    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
    transition:
      "border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease",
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
