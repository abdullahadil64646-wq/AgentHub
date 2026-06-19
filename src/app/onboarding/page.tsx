'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/context/AuthContext'
import { KARACHI_AREAS } from '@/lib/utils'
import { Building2, Check, ArrowRight } from 'lucide-react'

export default function OnboardingPage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState('')
  const [agencyName, setAgencyName] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedAreas, setSelectedAreas] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1) // 1: basic info, 2: areas

  useEffect(() => {
    if (!user) router.push('/login')
  }, [user, router])

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    )
  }

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) { setError('Please enter your full name.'); return }
    if (!phone.trim()) { setError('Please enter your phone number.'); return }
    setError('')
    setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedAreas.length === 0) {
      setError('Please select at least one area of operation.')
      return
    }
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.from('profiles').insert({
        id: user!.id,
        full_name: fullName.trim(),
        agency_name: agencyName.trim() || null,
        phone_number: phone.trim(),
        areas_of_operation: selectedAreas,
      })
      if (error) throw error
      await refreshProfile()
      router.push('/feed')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save profile. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #f0fdf4 0%, #d1fae5 40%, #ecfdf5 100%)',
      padding: '24px 16px',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
    }}>
      <div style={{ width: '100%', maxWidth: 440, paddingTop: 20 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px', boxShadow: '0 8px 24px rgba(16,185,129,0.35)',
          }}>
            <Building2 size={26} color="white" strokeWidth={2} />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>
            Set Up Your Profile
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
            Help other agents find and trust you
          </p>
        </div>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {[1, 2].map((s) => (
            <div key={s} style={{
              flex: 1, height: 4, borderRadius: 999,
              background: step >= s ? '#10b981' : '#d1d5db',
              transition: 'background 0.3s ease',
            }} />
          ))}
        </div>

        {error && (
          <div style={{
            background: '#fee2e2', border: '1px solid #fca5a5',
            borderRadius: 10, padding: '10px 14px', marginBottom: 14,
            fontSize: 13, color: '#991b1b',
          }}>
            {error}
          </div>
        )}

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <form onSubmit={handleStep1} noValidate>
            <div className="form-section">
              <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
                Basic Information
              </h2>

              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="onboard-name">Full Name *</label>
                <input
                  id="onboard-name"
                  className="input-field"
                  type="text"
                  placeholder="Muhammad Ahmed"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="onboard-agency">Agency / Company Name</label>
                <input
                  id="onboard-agency"
                  className="input-field"
                  type="text"
                  placeholder="Al-Habib Real Estate (optional)"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                />
              </div>

              <div>
                <label className="label" htmlFor="onboard-phone">
                  WhatsApp Number *
                </label>
                <input
                  id="onboard-phone"
                  className="input-field"
                  type="tel"
                  placeholder="03XX-XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  This is shown to other agents for WhatsApp contact
                </p>
              </div>
            </div>

            <button type="submit" className="btn-primary" id="onboard-step1-btn">
              Continue <ArrowRight size={16} />
            </button>
          </form>
        )}

        {/* Step 2: Areas */}
        {step === 2 && (
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-section">
              <h2 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                Areas of Operation
              </h2>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 14 }}>
                Select all Karachi areas where you have properties / buyers. ({selectedAreas.length} selected)
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {KARACHI_AREAS.map((area) => {
                  const isSelected = selectedAreas.includes(area)
                  return (
                    <button
                      key={area}
                      type="button"
                      className={`area-tag ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleArea(area)}
                      id={`area-${area.replace(/\s+/g, '-').toLowerCase()}`}
                    >
                      {isSelected && <Check size={11} />}
                      {area}
                    </button>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setStep(1)}
                style={{ flex: '0 0 auto', padding: '12px 16px' }}
                id="onboard-back-btn"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || selectedAreas.length === 0}
                id="onboard-submit-btn"
              >
                {loading ? '⏳ Saving...' : '🚀 Join the Network'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
