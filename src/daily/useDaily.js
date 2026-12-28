import { useEffect, useState } from 'react'
import { useAccount } from '../AccountContext.jsx'
import { loadMyDaily } from '../progress.js'
import { SIZE, today } from './day.js'
import { readDaily } from './store.js'

// Has today's set been played? On this device, or by the signed-in user on any other one.
// saved: the account's own scores by date; ready: false until they are known; done: answers given in a set left halfway
export function useDaily() {
  const { user, loading } = useAccount(), id = user?.id
  const [local] = useState(readDaily)
  const [got, setGot] = useState(null)
  useEffect(() => {
    if (!id) return
    let live = true
    const set = (days) => { if (live) setGot({ id, days }) }
    const t = setTimeout(() => set({}), 5000)   // a slow connection must not keep the questions away
    loadMyDaily().then((days) => { clearTimeout(t); set(days) }).catch(() => { clearTimeout(t); set({}) })
    return () => { live = false; clearTimeout(t) }
  }, [id])
  const mine = got && got.id === id, saved = mine ? got.days : {}
  const date = today(), score = saved[date] ?? local.days[date]
  return { saved, score, ready: !loading && (!id || Boolean(mine)),
    done: score == null && local.now?.date === date && local.now.picks.length < SIZE ? local.now.picks.length : 0 }
}
