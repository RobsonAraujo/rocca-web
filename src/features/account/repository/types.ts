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
  /**
   * Whether the user turned on AI answers (beta, off by default). False when
   * there's no row the caller can see.
   */
  findAiAccess(userId: string): Promise<boolean>
  /**
   * Turns AI answers on or off for the signed-in user (the session's user,
   * not an id: the database function reads it from the JWT).
   */
  setAiAccess(enabled: boolean): Promise<void>
}
