// api/items.ts
import { supabase } from "../lib/supabase";
import type { Item } from "../types";

export async function fetchItems(userId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("user_id", userId)
    .order("rank")
    .range(0, 2000);

  if (error) throw error;
  return data ?? [];
}

export async function insertItem(
  userId: string,
  item: Omit<Item, "id" | "user_id">,
): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .insert({ ...item, user_id: userId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function upsertItems(
  userId: string,
  items: Item[],
): Promise<void> {
  const updates = items.map((item) => ({
    id: item.id,
    title: item.title,
    list: item.list,
    rank: item.rank,
    user_id: userId,
  }));

  const { error } = await supabase.from("items").upsert(updates);

  if (error) throw error;
}

export async function deleteItem(id: Item["id"]): Promise<void> {
  const { error } = await supabase.from("items").delete().eq("id", id);

  if (error) throw error;
}
