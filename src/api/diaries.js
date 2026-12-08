import { supabase } from '../lib/supabase.js'

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase URL과 publishable/anon key를 .env.local에 설정해 주세요.')
  }
  return supabase
}

export async function fetchDiaries() {
  const { data, error } = await requireSupabase()
    .from('diaries')
    .select('id, content, emotion, created_at')
    .order('created_at', { ascending: false })

  if (error) throw new Error(`일기를 불러오지 못했습니다: ${error.message}`)
  return data
}

export async function createDiary({ content, emotion }) {
  const { data, error } = await requireSupabase()
    .from('diaries')
    .insert({ content, emotion })
    .select('id, content, emotion, created_at')
    .single()

  if (error) throw new Error(`일기를 저장하지 못했습니다: ${error.message}`)
  return data
}

export async function removeDiary(id) {
  const { error } = await requireSupabase()
    .from('diaries')
    .delete()
    .eq('id', id)

  if (error) throw new Error(`일기를 삭제하지 못했습니다: ${error.message}`)
}
