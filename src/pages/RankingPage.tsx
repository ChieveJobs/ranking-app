// App.tsx
import { useEffect, useMemo, useState } from "react";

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
  }, [user, listId, loadItems, loadList]);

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

  function handlePointerMove(e: PointerEvent) {
    const element = document.elementFromPoint(e.clientX, e.clientY);

    const card = element?.closest("[data-item-id]");

    if (card) {
      setDropTargetId(card.getAttribute("data-item-id") as Item["id"]);
      return;
    }

    const list = element?.closest("[data-list-id]");

    if (list) {
      setDropTargetId(
        list.getAttribute("data-list-id") as "available" | "ranked",
      );
    }
  }

  function handleDragStart(id: Item["id"]) {
    setDraggedId(id);
    window.addEventListener("pointermove", handlePointerMove);
  }

  function handleDragOverItem(id: Item["id"]) {
    setDropTargetId(id);
  }

  function handleDragOverList(listId: "available" | "ranked") {
    setDropTargetId((current) => {
      const isCard = items.some((item) => item.id === current);
      return isCard ? current : listId;
    });
  }

  function handleDrop() {
    window.removeEventListener("pointermove", handlePointerMove);

    const activeId = draggedId;
    const overId = dropTargetId;

    setDraggedId(null);
    setDropTargetId(null);

    if (!activeId || !overId || activeId === overId) {
      return;
    }

    saveHistory();

    setItems((prev) => {
      const activeItem = prev.find((x) => x.id === activeId);

      if (!activeItem) return prev;

      const overItem = prev.find((x) => x.id === overId);

      const targetList = (overItem?.status ?? overId) as "available" | "ranked";

      const withoutActive = prev.filter((x) => x.id !== activeId);

      let insertAt = withoutActive.length;

      if (overItem) {
        insertAt = withoutActive.findIndex((x) => x.id === overItem.id);
      } else {
        let lastIndex = -1;

        withoutActive.forEach((item, index) => {
          if (item.status === targetList) {
            lastIndex = index;
          }
        });

        insertAt = lastIndex + 1;
      }

      const next = [...withoutActive];

      next.splice(insertAt, 0, {
        ...activeItem,
        status: targetList,
      });

      let availableRank = 0;
      let rankedRank = 0;

      const updated = next.map((item) => ({
        ...item,
        rank: item.status === "available" ? availableRank++ : rankedRank++,
      }));

      persist(updated);

      if (targetList === "ranked") {
        setAvailableSearchTerm("");
        setRandomResult(null);
      }

      return updated;
    });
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
      <h1>Rank King</h1>
      <h2>{list?.name ?? "No list selected"}</h2>
      {/* <FileImport onImport={importItems} /> */}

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

      {saving && <span> Saving...</span>}
      <button
        onClick={handleRandom}
        disabled={isRandomizing}
        style={styles.randomButton}
      >
        🎲 {isRandomizing ? "Picking..." : "Random"}
      </button>

      {randomResult && <div style={styles.randomResult}>{randomResult}</div>}
      <div className='lists-container'>
        <ItemList
          title={`${available.length} Unranked`}
          items={available}
          statusId='available'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          onDragStart={handleDragStart}
          onDragOverItem={handleDragOverItem}
          onDragOverList={handleDragOverList}
          onDrop={handleDrop}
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
          onDragStart={handleDragStart}
          onDragOverItem={handleDragOverItem}
          onDragOverList={handleDragOverList}
          onDrop={handleDrop}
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
    </main>
  );
}

export default RankingPage;

const styles = {
  main: {
    padding: "20px",
  },

  undoButton: {
    marginTop: "15px",
    marginBottom: "10px",
    marginRight: "10px",
    padding: "10px 18px",
    fontSize: "16px",
    fontWeight: 600,
    borderRadius: "8px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    cursor: "pointer",
    boxShadow: "var(--shadow)",
  },

  exportButton: {
    padding: "10px 18px",
    fontSize: "16px",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    background: "var(--bg)",
    color: "var(--text-h)",
    cursor: "pointer",
  },
  randomButton: {
    marginTop: "15px",
    marginBottom: "10px",
    padding: "10px 18px",
    fontSize: "16px",
    fontWeight: 600,
    borderRadius: "8px",
    border: "1px solid var(--accent)",
    background: "var(--accent-bg)",
    color: "var(--accent)",
    cursor: "pointer",
  },

  randomResult: {
    marginBottom: "15px",
    padding: "20px",
    fontSize: "28px",
    fontWeight: 700,
    textAlign: "center" as const,
    background: "var(--bg)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    minHeight: "40px",
  },
} as const;
