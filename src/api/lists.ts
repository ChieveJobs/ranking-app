// api/lists.ts
import { supabase } from "../lib/supabase";

export type RankingList = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
};

export async function fetchLists(userId: string): Promise<RankingList[]> {
  const { data, error } = await supabase
    .from("lists")
    .select("*")
    .eq("user_id", userId)
    .order("created_at");

  if (error) throw error;
  return data ?? [];
}

export async function fetchList(listId: string): Promise<RankingList | null> {
  const { data, error } = await supabase
    .from("lists")
    .select("*")
    .eq("id", listId)
    .single();

  if (error) throw error;

  return data;
}

export async function createList(
  userId: string,
  name: string,
): Promise<RankingList> {
  const { data, error } = await supabase
    .from("lists")
    .insert({ user_id: userId, name })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteList(id: string): Promise<void> {
  const { error } = await supabase.from("lists").delete().eq("id", id);

  if (error) throw error;
}
