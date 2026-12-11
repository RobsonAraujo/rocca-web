import type { SupabaseClient } from "@supabase/supabase-js"

import {
  createAdminClient,
  createPublishableClient,
  isLocalSupabase,
} from "./local-supabase"

/**
 * Throwaway users for one test file: `create` makes a confirmed user and a
 * client signed in as them; `cleanup` (in `afterAll`) deletes them all, and
 * their rows go with them (on delete cascade).
 */
export function createTestUsers(runId: string) {
  const password = `it-${runId}-Pa55word`
  const created: string[] = []

  return {
    async create(
      label: string,
    ): Promise<{ id: string; client: SupabaseClient }> {
      const admin = createAdminClient()
      const email = `it-${runId}-${label}@example.com`
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      })
      if (error || !data.user) throw error ?? new Error("No user created")
      created.push(data.user.id)

      const client = createPublishableClient()
      const signIn = await client.auth.signInWithPassword({ email, password })
      if (signIn.error) throw signIn.error
      return { id: data.user.id, client }
    },

    async cleanup() {
      if (!isLocalSupabase()) return
      const admin = createAdminClient()
      for (const id of created) await admin.auth.admin.deleteUser(id)
    },
  }
}
