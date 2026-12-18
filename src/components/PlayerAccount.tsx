import { useEffect, useState, type FormEvent } from 'react'
import { accounts, useAccountToken } from '../lib/account'
import { scoreboardIdentity } from '../lib/scoreboard'

export function PlayerAccount() {
  const token = useAccountToken()
  const [mode, setMode] = useState<'signin' | 'signup' | 'verify'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const headers = () => ({ Authorization: `Bearer ${scoreboardIdentity()}`, 'X-Player-Session': token, 'Content-Type': 'application/json' })
  useEffect(() => {
    let active = true
    if (token) {
      fetch('/api/scoreboard?linkedin=1', { headers: headers() }).then(async res => {
        if (!res.ok) throw new Error()
        const data = await res.json()
        if (active) setLinkedin(data.linkedin)
      }).catch(() => { if (active) setMessage('Could not load your LinkedIn profile.') })
    } else setLinkedin('')
    return () => { active = false }
  }, [token])
  if (!accounts) return null
  const auth = accounts.auth
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      if (token) {
        const saved = await fetch('/api/scoreboard?linkedin=1', { method: 'POST', headers: headers(), body: JSON.stringify({ linkedin: linkedin.trim() }) })
        if (!saved.ok) throw new Error((await saved.json()).error)
        setMessage(linkedin.trim() ? 'LinkedIn profile published.' : 'LinkedIn profile removed.')
      } else {
        const result = mode === 'verify' ? await auth.verifyOtp({ email, token: otp.trim(), type: 'signup' })
          : mode === 'signup' ? await auth.signUp({ email, password }) : await auth.signInWithPassword({ email, password })
        if (result.error) throw result.error
        setPassword('')
        if (mode === 'signup' && !result.data.session) { setMode('verify'); setMessage('Enter the verification code from your email.') }
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Please try again.') }
    finally { setBusy(false) }
  }
  return <details><summary>Account &amp; LinkedIn</summary>
    <form className="player-profile-form" onSubmit={submit}>
      {token ? <label>Public LinkedIn profile (optional)<input type="url" placeholder="https://www.linkedin.com/in/your-name" value={linkedin} onChange={e => setLinkedin(e.target.value)} /></label>
        : <>
          <button type="button" className="quiet-button" onClick={async () => {
            const { error } = await auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })
            if (error) setMessage(error.message)
          }}>Continue with Google</button>
          <label>Email<input required type="email" autoComplete="email" readOnly={mode === 'verify'} value={email} onChange={e => setEmail(e.target.value)} /></label>
          {mode === 'verify' ? <label>Verification code<input required autoComplete="one-time-code" inputMode="numeric" value={otp} onChange={e => setOtp(e.target.value)} /></label>
            : <label>Password<input required type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>}
        </>}
      <button className="quiet-button" disabled={busy}>{token ? 'Save LinkedIn profile' : mode === 'verify' ? 'Verify email' : mode === 'signup' ? 'Create account' : 'Sign in'}</button>
      {token ? <button type="button" onClick={async () => { const { error } = await auth.signOut(); setMessage(error?.message ?? 'Signed out.') }}>Sign out</button>
        : <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage('') }}>{mode === 'signin' ? 'Create an account' : 'Back to sign in'}</button>}
      {message && <p role="status">{message}</p>}
    </form>
  </details>
}
