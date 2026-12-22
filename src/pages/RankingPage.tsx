// App.tsx
import { useEffect, useMemo, useRef, useState } from "react";

// import FileImport from "./components/FileImport";
import ItemList from "../components/ItemList";
import type { Item } from "../types";
import { fetchItems, insertItem, upsertItems, deleteItem } from "../api/items";
import { useAuth } from "../context/AuthContext";
import { useParams } from "react-router-dom";
import { fetchList, type RankingList } from "../api/lists";

function RankingPage() {
  const { user } = useAuth();
  const { listId } = useParams<{ listId: string }>();
  const [list, setList] = useState<RankingList>();
  const [items, setItems] = useState<Item[]>([]);
  const [availableSearchTerm, setAvailableSearchTerm] = useState("");
  const [rankedSearchTerm, setRankedSearchTerm] = useState("");
  const [history, setHistory] = useState<Item[][]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [randomResult, setRandomResult] = useState<string | null>(null);
  const [isRandomizing, setIsRandomizing] = useState(false);
  const [draggedId, setDraggedId] = useState<Item["id"] | null>(null);
  const [dropTargetId, setDropTargetId] = useState<
    Item["id"] | "available" | "ranked" | null
  >(null);
  const [dropPosition, setDropPosition] = useState<"before" | "after" | null>(
    null,
  );

  // Authoritative drag state, kept in a ref so pointerup can read the latest
  // target without waiting for a re-render. `dragGhost` is the renderable
  // copy of the same data (position updated via requestAnimationFrame).
  type DragState = {
    id: Item["id"];
    startX: number;
    startY: number;
    x: number;
    y: number;
    offsetX: number;
    offsetY: number;
    width: number;
    active: boolean;
    dropTargetId: Item["id"] | "available" | "ranked" | null;
    dropPosition: "before" | "after" | null;
  };
  const dragRef = useRef<DragState | null>(null);
  const ghostRaf = useRef<number | null>(null);
  const [dragGhost, setDragGhost] = useState<DragState | null>(null);
  const itemsRef = useRef<Item[]>(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const available = useMemo(
    () => items.filter((item) => item.status === "available"),
    [items],
  );

  const ranked = useMemo(
    () => items.filter((item) => item.status === "ranked"),
    [items],
  );

  useEffect(() => {
    if (user) loadItems();
    if (listId) loadList();
  }, [user, listId]);

  async function loadItems() {
    if (!user || !listId) return;

    setLoading(true);

    try {
      const data = await fetchItems(user.id, listId);
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadList() {
    if (!user || !listId) return;

    setLoading(true);

    try {
      const data = await fetchList(listId);

      if (!data) return;

      setList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function saveHistory() {
    setHistory((prev) => [...prev, structuredClone(items)]);
  }

  function undo() {
    const previous = history[history.length - 1];

    if (!previous) return;

    setItems(previous);
    persist(previous);

    setHistory((prev) => prev.slice(0, -1));
  }

  // async function importItems(lines: string[]) {
  //   saveHistory();
  //
  //   const newItems = lines.map((title, index) => ({
  //     title,
  //     list: "available",
  //     rank: index,
  //   }));
  //
  //   await supabase.from("items").delete().gte("rank", 0);
  //   await supabase.from("items").insert(newItems);
  //
  //   await loadItems();
  // }

  async function persist(newItems: Item[]) {
    if (!user || !listId) return;

    setSaving(true);

    try {
      await upsertItems(user.id, listId, newItems);
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  }

  function scheduleGhostUpdate() {
    if (ghostRaf.current !== null) return;
    ghostRaf.current = requestAnimationFrame(() => {
      ghostRaf.current = null;
      const drag = dragRef.current;
      if (drag?.active) setDragGhost({ ...drag });
    });
  }

  function updateDropTarget(e: PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;

    const element = document.elementFromPoint(e.clientX, e.clientY);
    const card = element?.closest("[data-item-id]");

    if (card) {
      const targetId = card.getAttribute("data-item-id") as Item["id"];
      if (targetId === drag.id) {
        // Hovering the card being dragged: keep it as the target so the
        // drop is a no-op instead of falling through to "end of column".
        if (drag.dropTargetId !== drag.id) {
          drag.dropTargetId = drag.id;
          drag.dropPosition = null;
          setDropTargetId(drag.id);
          setDropPosition(null);
        }
        return;
      }
      const rect = card.getBoundingClientRect();
      const position =
        e.clientY < rect.top + rect.height / 2 ? "before" : "after";
      if (drag.dropTargetId !== targetId || drag.dropPosition !== position) {
        drag.dropTargetId = targetId;
        drag.dropPosition = position;
        setDropTargetId(targetId);
        setDropPosition(position);
      }
      return;
    }

    const listEl = element?.closest("[data-list-id]");
    if (listEl) {
      const target = listEl.getAttribute("data-list-id") as
        | "available"
        | "ranked";
      if (drag.dropTargetId !== target) {
        drag.dropTargetId = target;
        drag.dropPosition = null;
        setDropTargetId(target);
        setDropPosition(null);
      }
    }
  }

  function handlePointerMove(e: PointerEvent) {
    const drag = dragRef.current;
    if (!drag) return;

    drag.x = e.clientX;
    drag.y = e.clientY;

    // Don't start the drag (or show the ghost) until the pointer actually
    // moves, so a plain click doesn't flash a ghost.
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 5) {
        return;
      }
      drag.active = true;
      setDraggedId(drag.id);
      document.body.style.cursor = "grabbing";
      setDragGhost({ ...drag });
    }

    updateDropTarget(e);
    scheduleGhostUpdate();
  }

  function applyDrop(
    activeId: Item["id"],
    overId: Item["id"] | "available" | "ranked",
    position: "before" | "after" | null,
  ) {
    const prev = itemsRef.current;
    const activeItem = prev.find((x) => x.id === activeId);
    if (!activeItem) return;

    const overItem = prev.find((x) => x.id === overId);
    const targetList = (overItem?.status ?? overId) as "available" | "ranked";
    const withoutActive = prev.filter((x) => x.id !== activeId);

    let insertAt = withoutActive.length;

    if (overItem) {
      const index = withoutActive.findIndex((x) => x.id === overItem.id);
      insertAt = position === "after" ? index + 1 : index;
    } else {
      let lastIndex = -1;
      withoutActive.forEach((item, index) => {
        if (item.status === targetList) lastIndex = index;
      });
      insertAt = lastIndex + 1;
    }

    const next = [...withoutActive];
    next.splice(insertAt, 0, { ...activeItem, status: targetList });

    let availableRank = 0;
    let rankedRank = 0;
    const updated = next.map((item) => ({
      ...item,
      rank: item.status === "available" ? availableRank++ : rankedRank++,
    }));

    saveHistory();
    setItems(updated);
    persist(updated);

    if (targetList === "ranked") {
      setAvailableSearchTerm("");
      setRandomResult(null);
    }
  }

  function endDrag(commit: boolean) {
    const drag = dragRef.current;
    if (!drag) return;

    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerCancel);
    if (ghostRaf.current !== null) {
      cancelAnimationFrame(ghostRaf.current);
      ghostRaf.current = null;
    }
    dragRef.current = null;
    document.body.style.cursor = "";
    setDraggedId(null);
    setDropTargetId(null);
    setDropPosition(null);
    setDragGhost(null);

    if (commit && drag.active && drag.dropTargetId && drag.dropTargetId !== drag.id) {
      applyDrop(drag.id, drag.dropTargetId, drag.dropPosition);
    }
  }

  function handlePointerUp(e: PointerEvent) {
    if (dragRef.current?.active) e.preventDefault();
    endDrag(true);
  }

  function handlePointerCancel() {
    endDrag(false);
  }

  function handleDragStart(id: Item["id"], e: React.PointerEvent) {
    if (dragRef.current) return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      active: false,
      dropTargetId: null,
      dropPosition: null,
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);
  }

  async function handleAdd(title: string) {
    const trimmed = title.trim();

    if (!trimmed || !user || !listId) return;

    saveHistory();

    const newItem = {
      title: trimmed,
      status: "available" as const,
      rank: available.length,
    };

    try {
      const data = await insertItem(user.id, listId, newItem);
      setItems((prev) => [...prev, data]);
    } catch (err) {
      console.error(err);
    }
  }

  function handleRename(id: Item["id"], title: string) {
    saveHistory();

    const updated = items.map((item) =>
      item.id === id ? { ...item, title } : item,
    );

    setItems(updated);
    persist(updated);
  }

  async function handleDelete(id: Item["id"]) {
    saveHistory();

    try {
      await deleteItem(id);
    } catch (err) {
      console.error("Delete failed:", err);
      return;
    }

    const updated = items.filter((item) => item.id !== id);

    let availableRank = 0;
    let rankedRank = 0;

    const reranked = updated.map((item) => ({
      ...item,
      rank: item.status === "available" ? availableRank++ : rankedRank++,
    }));

    setItems(reranked);
    persist(reranked);
  }

  function handleRandom() {
    if (available.length === 0 || isRandomizing) return;

    setIsRandomizing(true);

    let ticks = 0;
    const maxTicks = 20;

    const interval = setInterval(() => {
      const randomItem =
        available[Math.floor(Math.random() * available.length)];

      setRandomResult(randomItem.title);

      ticks++;

      if (ticks >= maxTicks) {
        clearInterval(interval);

        const finalItem =
          available[Math.floor(Math.random() * available.length)];

        setRandomResult(finalItem.title);
        setIsRandomizing(false);
        setAvailableSearchTerm(finalItem.title);
      }
    }, 100);
  }

  function exportRanking() {
    const text = ranked
      .map((item, index) => `${index + 1}. ${item.title}`)
      .join("\n");

    const blob = new Blob([text]);
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "ranking.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  if (!listId) {
    return <div>No list selected.</div>;
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <div style={styles.heading}>
          <p style={styles.eyebrow}>Rank King</p>
          <h1>{list?.name ?? "No list selected"}</h1>
        </div>

        <div style={styles.toolbar}>
          <button
            onClick={undo}
            disabled={history.length === 0}
            style={styles.undoButton}
          >
            ↶ Undo
          </button>

          <button onClick={exportRanking} style={styles.exportButton}>
            Export Ranking
          </button>

          <button
            onClick={handleRandom}
            disabled={isRandomizing}
            style={styles.randomButton}
          >
            🎲 {isRandomizing ? "Picking..." : "Random"}
          </button>

          {saving && (
            <span style={styles.saving}>
              <span style={styles.savingDot} />
              Saving…
            </span>
          )}
        </div>
      </header>

      {randomResult && (
        <div style={styles.randomResult}>
          <span style={styles.randomLabel}>Random pick</span>
          <span>{randomResult}</span>
        </div>
      )}
      <div className='lists-container'>
        <ItemList
          title={`${available.length} Unranked`}
          items={available}
          statusId='available'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          dropPosition={dropPosition}
          onDragStart={handleDragStart}
          ordered={false}
          searchable={true}
          addable={true}
          onAdd={handleAdd}
          onRename={handleRename}
          onDelete={handleDelete}
          editable={true}
          searchTerm={availableSearchTerm}
          onSearchChange={setAvailableSearchTerm}
        />

        <ItemList
          title='Ranked'
          items={ranked}
          statusId='ranked'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          dropPosition={dropPosition}
          onDragStart={handleDragStart}
          ordered={true}
          searchable={true}
          addable={false}
          onAdd={handleAdd}
          onRename={handleRename}
          onDelete={handleDelete}
          editable={false}
          searchTerm={rankedSearchTerm}
          onSearchChange={setRankedSearchTerm}
        />
      </div>

      {dragGhost &&
        (() => {
          const ghostItem = items.find((item) => item.id === dragGhost.id);
          if (!ghostItem) return null;
          return (
            <div
              aria-hidden='true'
              style={{
                ...styles.ghost,
                left: dragGhost.x - dragGhost.offsetX,
                top: dragGhost.y - dragGhost.offsetY,
                width: dragGhost.width,
              }}
            >
              {ghostItem.status === "ranked" && (
                <span style={styles.ghostRank}>{ghostItem.rank + 1}</span>
              )}
              <span style={styles.ghostTitle}>{ghostItem.title}</span>
            </div>
          );
        })()}
    </main>
  );
}

export default RankingPage;

const styles = {
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    maxWidth: "1280px",
    width: "100%",
    margin: "0 auto",
    padding: "28px 24px 0",
  },

  header: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    flexWrap: "wrap" as const,
    gap: "16px",
    marginBottom: "20px",
  },

  heading: {
    minWidth: 0,
  },

  eyebrow: {
    margin: "0 0 4px",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    color: "var(--accent)",
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap" as const,
    gap: "8px",
  },

  saving: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "8px 12px",
    fontSize: "14px",
    color: "var(--text)",
  },

  savingDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "var(--accent)",
  },

  buttonBase: {
    padding: "9px 16px",
    fontSize: "15px",
    fontWeight: 600,
    borderRadius: "9px",
    cursor: "pointer",
  },

  undoButton: {
    padding: "9px 16px",
    fontSize: "15px",
    fontWeight: 600,
    borderRadius: "9px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    cursor: "pointer",
  },

  exportButton: {
    padding: "9px 16px",
    fontSize: "15px",
    fontWeight: 600,
    borderRadius: "9px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text-h)",
    cursor: "pointer",
  },
  randomButton: {
    padding: "9px 16px",
    fontSize: "15px",
    fontWeight: 600,
    borderRadius: "9px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    cursor: "pointer",
  },

  randomResult: {
    display: "flex",
    alignItems: "baseline",
    gap: "12px",
    flexWrap: "wrap" as const,
    marginBottom: "20px",
    padding: "14px 18px",
    fontSize: "24px",
    fontWeight: 700,
    color: "var(--text-h)",
    background: "var(--accent-bg)",
    borderRadius: "var(--radius)",
    border: "1px solid var(--accent-border)",
    maxWidth: "1280px",
    width: "100%",
  },

  randomLabel: {
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    color: "var(--accent)",
  },

  ghost: {
    position: "fixed" as const,
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "11px 12px",
    background: "var(--bg)",
    border: "1px solid var(--accent)",
    borderRadius: "10px",
    boxShadow: "0 12px 28px rgba(0, 0, 0, 0.18)",
    color: "var(--text-h)",
    pointerEvents: "none" as const,
    transform: "rotate(-1deg) scale(1.02)",
    opacity: 0.95,
  },

  ghostRank: {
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

  ghostTitle: {
    flex: 1,
    minWidth: 0,
    overflowWrap: "anywhere" as const,
  },
} as const;
