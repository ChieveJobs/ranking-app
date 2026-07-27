import { useEffect, useMemo, useState } from "react";

import { supabase } from "./lib/supabase";

import FileImport from "./components/FileImport";
import ItemList from "./components/ItemList";
import type { Item } from "./types";

function App() {
  // One array is the source of truth; available/ranked below are just
  // filtered views of it for rendering.
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [draggedId, setDraggedId] = useState<Item["id"] | null>(null);
  const [dropTargetId, setDropTargetId] = useState<
    Item["id"] | "available" | "ranked" | null
  >(null);

  const available = useMemo(
    () => items.filter((item) => item.list === "available"),
    [items],
  );
  const ranked = useMemo(
    () => items.filter((item) => item.list === "ranked"),
    [items],
  );

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    setLoading(true);

    const { data, error } = await supabase
      .from("items")
      .select("*")
      .order("rank");

    if (error || !data) {
      console.error(error);
      setLoading(false);
      return;
    }

    setItems(data);
    setLoading(false);
  }

  async function importItems(lines: string[]) {
    const newItems = lines.map((title, index) => ({
      title,
      list: "available",
      rank: index,
    }));

    await supabase.from("items").delete().gte("rank", 0);
    await supabase.from("items").insert(newItems);

    await loadItems();
  }

  async function persist(newItems: Item[]) {
    setSaving(true);

    const availableUpdates = newItems
      .filter((item) => item.list === "available")
      .map((item, index) => ({
        id: item.id,
        title: item.title,
        list: "available",
        rank: index,
      }));

    const rankedUpdates = newItems
      .filter((item) => item.list === "ranked")
      .map((item, index) => ({
        id: item.id,
        title: item.title,
        list: "ranked",
        rank: index,
      }));

    const { error } = await supabase
      .from("items")
      .upsert([...availableUpdates, ...rankedUpdates]);

    if (error) {
      console.error("Save error:", error);
    }

    setSaving(false);
  }

  function handleDragStart(id: Item["id"]) {
    setDraggedId(id);
  }

  function handleDragOverItem(id: Item["id"]) {
    setDropTargetId(id);
  }

  function handleDragOverList(listId: "available" | "ranked") {
    // Only treat this as "over the list itself" (i.e. drop at the end) if
    // we're not currently over a specific card — onDragOver bubbles up
    // from cards to the container, so the card's handler (which runs
    // first) already set a more specific target.
    setDropTargetId((current) => {
      const overACard = items.some((item) => item.id === current);
      return overACard ? current : listId;
    });
  }

  function handleDrop() {
    const activeId = draggedId;
    const overId = dropTargetId;

    setDraggedId(null);
    setDropTargetId(null);

    if (activeId === null || overId === null || activeId === overId) return;

    setItems((prev) => {
      const activeItem = prev.find((x) => x.id === activeId);
      if (!activeItem) return prev;

      const overItem = prev.find((x) => x.id === overId);
      const targetList = (overItem?.list ?? overId) as "available" | "ranked";

      if (targetList !== "available" && targetList !== "ranked") return prev;

      const withoutActive = prev.filter((x) => x.id !== activeId);

      let insertAt: number;

      if (overItem) {
        insertAt = withoutActive.findIndex((x) => x.id === overId);
      } else {
        // Dropped on empty list space — insert after the last item
        // currently in that list.
        let lastIndexOfList = -1;
        withoutActive.forEach((x, i) => {
          if (x.list === targetList) lastIndexOfList = i;
        });
        insertAt = lastIndexOfList + 1;
      }

      const updatedItem =
        activeItem.list === targetList
          ? activeItem
          : { ...activeItem, list: targetList };

      const withInserted = [...withoutActive];
      withInserted.splice(insertAt, 0, updatedItem);

      // Recompute rank per-list so it matches the new on-screen order
      // immediately, rather than staying stale until the next reload.
      let availableRank = 0;
      let rankedRank = 0;

      const next = withInserted.map((item) => {
        if (item.list === "available") {
          return { ...item, rank: availableRank++ };
        }

        return { ...item, rank: rankedRank++ };
      });

      persist(next);

      return next;
    });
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

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <main>
      <h1>Ranking Tool</h1>

      <FileImport onImport={importItems} />

      <button onClick={exportRanking}>Export Ranking</button>

      {saving && <span> Saving...</span>}

      <div style={styles.listsContainer}>
        <ItemList
          title={"Available " + available.length}
          items={available}
          listId='available'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          onDragStart={handleDragStart}
          onDragOverItem={handleDragOverItem}
          onDragOverList={handleDragOverList}
          onDrop={handleDrop}
          ordered={false}
        />

        <ItemList
          title='Ranked'
          items={ranked}
          listId='ranked'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          onDragStart={handleDragStart}
          onDragOverItem={handleDragOverItem}
          onDragOverList={handleDragOverList}
          onDrop={handleDrop}
          ordered={true}
        />
      </div>
    </main>
  );
}

export default App;

const styles = {
  main: {
    padding: "20px",
  },
  title: {
    marginBottom: "16px",
  },
  exportButton: {
    marginTop: "10px",
    padding: "8px 16px",
    cursor: "pointer",
  },
  saving: {
    marginLeft: "10px",
  },
  listsContainer: {
    display: "flex",
    gap: "40px",
    marginTop: "20px",
  },
} as const;
