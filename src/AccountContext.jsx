import { createContext, useContext, useEffect, useRef, useState } from 'react'

const AccountContext = createContext(null)

export async function accountRequest(path, { body, accountId, signal } = {}) {
  const response = await fetch(`/api/${path}`, body === undefined ? { signal } : {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'X-Prepverse-Request': '1',
      ...(accountId ? { 'X-Prepverse-Account': accountId } : {}),
    },
    body: JSON.stringify(body),
  })
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('The account service is unavailable.')
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

export function AccountProvider({ children }) {
  const [session, setSession] = useState({ user: null, practice: {} })
  const [loading, setLoading] = useState(true)
  const queue = useRef(Promise.resolve())

  useEffect(() => {
    let active = true
    accountRequest('auth/session', { signal: AbortSignal.timeout(4000) }).then((result) => {
      if (active) setSession(result)
    }).catch(() => {
      // Public pages remain available when the accounts service is offline.
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function authenticate(action, credentials) {
    const result = await accountRequest(`auth/${action}`, { body: credentials })
    if (result.user) setSession(result)
    return result
  }

  async function signOut() {
    await queue.current
    await accountRequest('auth/signout', { body: {} })
    setSession({ user: null, practice: {} })
  }

  function savePractice(body) {
    const accountId = session.user?.id
    const request = queue.current.then(async () => {
      const result = await accountRequest('progress/practice', { body, accountId })
      setSession((current) => current.user?.id === accountId ? { ...current, practice: result.practice } : current)
    })
    queue.current = request.catch(() => {})
    return request
  }

  return (
    <AccountContext.Provider value={{ ...session, loading, authenticate, signOut, savePractice }}>
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  return useContext(AccountContext)
}
