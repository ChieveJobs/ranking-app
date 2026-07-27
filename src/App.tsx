import { useEffect, useMemo, useState } from "react";

import { supabase } from "./lib/supabase";

import FileImport from "./components/FileImport";
import ItemList from "./components/ItemList";
import type { Item } from "./types";

function App() {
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
      .order("rank")
      .range(0, 2000);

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

    const updates = newItems.map((item) => ({
      id: item.id,
      title: item.title,
      list: item.list,
      rank: item.rank,
    }));

    const { error } = await supabase.from("items").upsert(updates);

    if (error) {
      console.error("Save error:", error);
    }

    setSaving(false);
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

    setItems((prev) => {
      const activeItem = prev.find((x) => x.id === activeId);

      if (!activeItem) return prev;

      const overItem = prev.find((x) => x.id === overId);

      const targetList = (overItem?.list ?? overId) as "available" | "ranked";

      const withoutActive = prev.filter((x) => x.id !== activeId);

      let insertAt = withoutActive.length;

      if (overItem) {
        insertAt = withoutActive.findIndex((x) => x.id === overItem.id);
      } else {
        let lastIndex = -1;

        withoutActive.forEach((item, index) => {
          if (item.list === targetList) {
            lastIndex = index;
          }
        });

        insertAt = lastIndex + 1;
      }

      const updatedItem =
        activeItem.list === targetList
          ? activeItem
          : {
              ...activeItem,
              list: targetList,
            };

      const next = [...withoutActive];

      next.splice(insertAt, 0, updatedItem);

      let availableRank = 0;
      let rankedRank = 0;

      const updated = next.map((item) => {
        if (item.list === "available") {
          return {
            ...item,
            rank: availableRank++,
          };
        }

        return {
          ...item,
          rank: rankedRank++,
        };
      });

      persist(updated);

      return updated;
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

  function handleRename(id: Item["id"], title: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, title } : item)),
    );

    persist(items.map((item) => (item.id === id ? { ...item, title } : item)));
  }

  return (
    <main style={styles.main}>
      <h1>Ranking Tool</h1>

      <FileImport onImport={importItems} />

      <button onClick={exportRanking}>Export Ranking</button>

      {saving && <span> Saving...</span>}

      <div className='lists-container'>
        <ItemList
          title={`${available.length} Unranked`}
          items={available}
          listId='available'
          draggedId={draggedId}
          dropTargetId={dropTargetId}
          onDragStart={handleDragStart}
          onDragOverItem={handleDragOverItem}
          onDragOverList={handleDragOverList}
          onDrop={handleDrop}
          ordered={false}
          searchable={true}
          onRename={handleRename}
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
          searchable={false}
          onRename={handleRename}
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
} as const;
