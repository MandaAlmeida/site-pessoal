import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isOwner } from "@/lib/auth";

/**
 * Verificação completa no servidor (o proxy faz só a checagem otimista).
 * Use no topo de layouts e Server Actions do /admin.
 */
export async function requireOwner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !(await isOwner(supabase, user))) redirect("/login");

  return { supabase, user };
}
