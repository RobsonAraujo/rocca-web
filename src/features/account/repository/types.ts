export type Profile = {
  id: string
  /** Display name from sign-up or Google. Null when none was given. */
  fullName: string | null
}

export interface ProfileRepository {
  /**
   * The profile for `userId`, or null when there's none the caller can see.
   * The Supabase implementation reads with the user's JWT, so RLS returns
   * nothing for anyone else's id.
   */
  findById(userId: string): Promise<Profile | null>
}
