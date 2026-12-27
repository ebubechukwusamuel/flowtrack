import { cache } from "react"
import { createClient } from "./supabase/server"

export const getSession = cache(async () => {
  const supabase = await createClient()
  // getUser() verifies the token with Supabase. getSession() would trust the cookie as sent.
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) return null

  return {
    user: {
      id: user.id,
      name: user.user_metadata?.name ?? user.email?.split("@")[0] ?? null,
      email: user.email ?? null,
      image: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? null,
    },
  }
})

export async function getUser() {
  const session = await getSession()
  return session?.user ?? null
}
