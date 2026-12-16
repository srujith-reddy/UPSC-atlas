import { supabase } from '../supabase.js'
import { timeZone } from '../studyTime.js'

// Study groups (supabase/schema.sql, "Study groups"). Every read and change goes through row level security
// and the group functions there, which check that the caller is a member (or the owner) first.

const MESSAGES = {
  NOT_SIGNED_IN: 'Sign in to use study groups.',
  GROUP_LIMIT: 'You can be in up to 10 groups. Leave one to make or join another.',
  GROUP_FULL: 'This group already has 50 members, the most a group can have.',
  BAD_CODE: 'That invite code does not match any group. Check it, or ask for a new link.',
  NOT_OWNER: 'Only the group owner can do that.',
  NOT_MEMBER: 'You are not a member of this group.',
  USE_LEAVE: 'To leave the group yourself, use Leave group.',
  GROUP_POST_LIMIT: 'You can post up to 50 times a day in a group. Try again tomorrow.',
}

function failure(error) {
  const text = `${error?.message || ''} ${error?.hint || ''}`
  for (const code of Object.keys(MESSAGES)) if (text.includes(code)) return new Error(MESSAGES[code])
  // the functions are missing until supabase/schema.sql has been run on the project
  if (error?.code === 'PGRST202' || error?.code === '42883' || error?.code === 'PGRST205' || error?.code === '42P01') {
    return Object.assign(new Error('Study groups are being set up. Please try again a little later.'), { setup: true })
  }
  if (error?.code === '23514') return new Error('Please check what you entered: something is too short or too long.')
  if (error?.message === 'Failed to fetch') return new Error('The server could not be reached. Check your connection and try again.')
  return new Error(error?.message || 'Something went wrong. Please try again.')
}

async function call(fn, args) {
  if (!supabase) throw new Error('Accounts are not available right now.')
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw failure(error)
  return data
}

export const myGroups = () => call('my_groups')
export const createGroup = (name, about) => call('create_group', { p_name: name, p_about: about || '' })
export const previewGroup = async (code) => (await call('group_preview', { p_code: code }))?.[0] || null
export const joinGroup = (code) => call('join_group', { p_code: code })
export const leaveGroup = (gid) => call('leave_group', { gid })
export const removeMember = (gid, member) => call('remove_member', { gid, member })
export const updateGroup = (gid, name, about) => call('update_group', { gid, p_name: name, p_about: about || '' })
export const resetInvite = (gid) => call('reset_invite', { gid })
export const deleteGroup = (gid) => call('delete_group', { gid })
export const groupCalendar = (gid) => call('group_calendar', { gid, p_days: 84, p_tz: timeZone() })
export const groupProgress = (gid, days) => call('group_progress', { gid, p_days: days || null })

export async function loadGroup(gid) {
  const { data, error } = await supabase.from('study_groups').select('id, name, about, invite_code, created_at').eq('id', gid).maybeSingle()
  if (error) throw failure(error)
  return data
}

export async function loadPosts(gid, before) {
  let q = supabase.from('group_posts').select('id, user_id, kind, subject, title, body, url, created_at')
    .eq('group_id', gid).order('id', { ascending: false }).limit(30)
  if (before) q = q.lt('id', before)
  const { data, error } = await q
  if (error) throw failure(error)
  return data
}

export async function addPost(gid, post) {
  const { data, error } = await supabase.from('group_posts').insert({ group_id: gid, ...post })
    .select('id, user_id, kind, subject, title, body, url, created_at').single()
  if (error) throw failure(error)
  return data
}

export async function removePost(id) {
  const { error } = await supabase.from('group_posts').delete().eq('id', id)
  if (error) throw failure(error)
}

export const inviteLink = (code) => `${window.location.origin}/groups/join/${code}`
