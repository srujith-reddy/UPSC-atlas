import { lazy } from 'react'
import { useAccount } from './AccountContext.jsx'
import { useWalled } from './guestTime.js'
import { useQuiet } from './support.js'

const SignIn = lazy(() => import('./pages/Account.jsx').then(({ AuthShell, AccountForm }) => ({
  default: () => (
    <div className="page account guest-wall">
      <header className="guest-wall__head">
        <h1>Sign up free to keep going</h1>
        <p>You have used UPSCAtlas for 30 minutes as a guest. The rest of the site needs an account: it is free, and this page opens as soon as you are in.</p>
      </header>
      <AuthShell pitch={PITCH}><AccountForm start="signup" guest={false} /></AuthShell>
    </div>
  ),
})))
const PITCH = {
  eyebrow: 'UPSCAtlas account',
  title: 'Everything stays free.',
  points: ['Every section, with no time limit', 'Your answers so far come with you', 'Notes and progress on every device'],
}

/** In place of a new section, once a guest has spent 30 minutes here (guestTime.js). */
export default function GuestWall({ pathname, children }) {
  const { user, loading, configured } = useAccount()
  const walled = useWalled(pathname) && configured && !loading && !user
  useQuiet(walled) // no other card on top
  return walled ? <SignIn /> : children
}
