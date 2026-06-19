'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error

        // Check if profile exists
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('id').eq('id', user.id).single()
          router.push(profile ? '/feed' : '/onboarding')
        }
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setSuccessMsg('Account created! Check your email to confirm, then sign in.')
        setMode('login')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 50%, #0f172a 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px 16px',
    }}>
      {/* Decorative background blobs */}
      <div style={{
        position: 'fixed', top: '-20%', right: '-10%',
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '-10%', left: '-10%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(5,150,105,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 400, position: 'relative' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', boxShadow: '0 8px 32px rgba(16,185,129,0.4)',
          }}>
            <Building2 size={30} color="white" strokeWidth={2} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'white', marginBottom: 4 }}>
            Agent Network
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)' }}>
            Karachi Real Estate Collaboration
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 20, padding: '28px 24px',
        }}>
          {/* Mode toggle */}
          <div className="tab-bar" style={{ marginBottom: 24, background: 'rgba(255,255,255,0.08)' }}>
            <button
              className={`tab-item ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); setSuccessMsg('') }}
              style={{ color: mode === 'login' ? '#0f172a' : 'rgba(255,255,255,0.6)' }}
              id="auth-tab-login"
            >
              Sign In
            </button>
            <button
              className={`tab-item ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => { setMode('signup'); setError(''); setSuccessMsg('') }}
              style={{ color: mode === 'signup' ? '#0f172a' : 'rgba(255,255,255,0.6)' }}
              id="auth-tab-signup"
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label className="label" htmlFor="auth-email" style={{ color: 'rgba(255,255,255,0.8)' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.4)', pointerEvents: 'none',
                }} />
                <input
                  id="auth-email"
                  type="email"
                  className="input-field"
                  placeholder="agent@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  style={{
                    paddingLeft: 36,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'white',
                  }}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 20 }}>
              <label className="label" htmlFor="auth-password" style={{ color: 'rgba(255,255,255,0.8)' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.4)', pointerEvents: 'none',
                }} />
                <input
                  id="auth-password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  placeholder={mode === 'signup' ? 'Min. 6 characters' : 'Your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  style={{
                    paddingLeft: 36, paddingRight: 42,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'white',
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.5)', padding: 0,
                  }}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)',
                borderRadius: 10, padding: '10px 14px', marginBottom: 14,
                fontSize: 13, color: '#fca5a5',
              }}>
                {error}
              </div>
            )}
            {successMsg && (
              <div style={{
                background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)',
                borderRadius: 10, padding: '10px 14px', marginBottom: 14,
                fontSize: 13, color: '#6ee7b7',
              }}>
                {successMsg}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              id="auth-submit-btn"
              style={{ fontSize: 15 }}
            >
              {loading
                ? '⏳ Please wait...'
                : mode === 'login'
                ? (<>Sign In <ArrowRight size={16} /></>)
                : 'Create Account'}
            </button>
          </form>

          {/* Divider note */}
          <p style={{
            textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.35)',
            marginTop: 20, lineHeight: 1.5,
          }}>
            {mode === 'login'
              ? "Don't have an account? Click \"Create Account\" above."
              : 'After signing up, check your email to confirm, then sign in.'}
          </p>
        </div>

        {/* Footer */}
        <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 20 }}>
          Karachi Real Estate Agent Network · For agents by agents
        </p>
      </div>
    </div>
  )
}
