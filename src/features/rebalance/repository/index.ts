import "server-only"

import { createSupabaseServerClient } from "@/lib/supabase/server"

import { SupabasePlanRepository } from "./supabase"
import type { PlanRepository } from "./types"

export type { PlanFields, PlanRepository } from "./types"

/**
 * The plan repository for this request, reading as the signed-in user so RLS
 * applies. Never cached: the client inside carries one person's session.
 */
export async function getPlanRepository(): Promise<PlanRepository> {
  return new SupabasePlanRepository(await createSupabaseServerClient())
}
