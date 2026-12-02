import { createClient } from '@supabase/supabase-js'
export const admin = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!)
export async function userFrom(req: any) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  const { data } = await admin.auth.getUser(token)
  return data.user
}
