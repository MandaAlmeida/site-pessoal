"use server";

import { requireOwner } from "@/lib/auth-server";
import { revalidateHome } from "@/lib/revalidate";
import type { Database, RoadmapItem, RoadmapStatus, RoadmapSubtopic } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];
type Result = { ok: true } | { ok: false; error: string };

// ---------------------------------------------------------------- perfil

export async function updateProfile(patch: Tables["profiles"]["Update"]): Promise<Result> {
  const { supabase, user } = await requireOwner();
  const { error } = await supabase.from("profiles").update({ ...patch, id: undefined }).eq("id", user.id);
  if (error) return { ok: false, error: error.message };
  revalidateHome();
  return { ok: true };
}

// ---------------------------------------------------------------- experiências

export async function saveExperience(input: Tables["experiences"]["Insert"]) {
  const { supabase } = await requireOwner();
  const { data, error } = await supabase.from("experiences").upsert(input).select().single();
  if (error) return { ok: false as const, error: error.message };
  revalidateHome();
  return { ok: true as const, data };
}

export async function deleteExperience(id: string): Promise<Result> {
  const { supabase } = await requireOwner();
  const { error } = await supabase.from("experiences").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateHome();
  return { ok: true };
}

export async function reorderExperiences(ids: string[]) {
  const { supabase } = await requireOwner();
  await Promise.all(ids.map((id, position) => supabase.from("experiences").update({ position }).eq("id", id)));
  revalidateHome();
}

// ---------------------------------------------------------------- roadmap

export async function saveRoadmapItem(input: Tables["roadmap_items"]["Insert"]) {
  const { supabase } = await requireOwner();
  const { data, error } = await supabase.from("roadmap_items").upsert(input).select().single();
  if (error) return { ok: false as const, error: error.message };
  revalidateHome();
  return { ok: true as const, data };
}

export async function deleteRoadmapItem(id: string): Promise<Result> {
  const { supabase } = await requireOwner();
  const { error } = await supabase.from("roadmap_items").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidateHome();
  return { ok: true };
}

/** Status a partir dos subtópicos: todos feitos = concluído, algum feito = estudando. */
function statusFromSubtopics(subtopics: RoadmapSubtopic[], current: RoadmapStatus): RoadmapStatus {
  const done = subtopics.filter((s) => s.done).length;
  if (done === subtopics.length) return "done";
  if (done > 0) return "studying";
  return current === "done" ? "next" : current;
}

/**
 * Marca/desmarca o progresso direto no site público.
 * Com `subtopic`, alterna aquele subtópico; sem, marca o item inteiro (e todos os subtópicos).
 */
export async function setRoadmapProgress(id: string, done: boolean, subtopic?: number) {
  const { supabase } = await requireOwner();
  const { data: item, error: readError } = await supabase.from("roadmap_items").select("*").eq("id", id).single();
  if (readError || !item) return { ok: false as const, error: readError?.message ?? "Item não encontrado" };

  let subtopics = Array.isArray(item.subtopics) ? item.subtopics : [];
  let status: RoadmapStatus;
  if (subtopic === undefined) {
    subtopics = subtopics.map((s) => ({ ...s, done }));
    status = done ? "done" : "next";
  } else {
    subtopics = subtopics.map((s, i) => (i === subtopic ? { ...s, done } : s));
    status = statusFromSubtopics(subtopics, item.status);
  }

  const { data, error } = await supabase.from("roadmap_items").update({ subtopics, status }).eq("id", id).select().single();
  if (error) return { ok: false as const, error: error.message };
  revalidateHome();
  return { ok: true as const, data: data as RoadmapItem };
}

export async function reorderRoadmap(ids: string[]) {
  const { supabase } = await requireOwner();
  await Promise.all(ids.map((id, position) => supabase.from("roadmap_items").update({ position }).eq("id", id)));
  revalidateHome();
}
