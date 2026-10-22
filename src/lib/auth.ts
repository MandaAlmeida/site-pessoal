import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

/**
 * O dono do site é o usuário do Supabase Auth que tem linha em profiles
 * (a mesma regra do RLS, via public.is_owner()).
 */
export async function isOwner(supabase: SupabaseClient<Database>, user: User | null) {
  if (!user) return false;
  const { data } = await supabase.rpc("is_owner");
  return data === true;
}
