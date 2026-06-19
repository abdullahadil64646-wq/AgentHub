'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/context/AuthContext'
import { KARACHI_AREAS, PROPERTY_TYPES, URGENCY_LEVELS, PURPOSES } from '@/lib/utils'
import { getPriceHint } from '@/lib/utils/currency'
import AppShell from '@/components/layout/AppShell'
import { Upload, X, Plus, Home, Search } from 'lucide-react'

type FormTab = 'listing' | 'buyer'

export default function CreatePage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, profile } = useAuth()
  const [activeTab, setActiveTab] = useState<FormTab>('listing')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Listing form state
  const [listingForm, setListingForm] = useState({
    purpose: 'Sale',
    property_type: 'House',
    location: '',
    size: '',
    price: '',
    description: '',
  })
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  // Buyer request form state
  const [buyerForm, setBuyerForm] = useState({
    property_type: 'House',
    location_preference: '',
    size_preference: '',
    budget_max: '',
    urgency: 'Medium',
    notes: '',
  })

  // Redirect to login if not authenticated
  if (!user || !profile) {
    return (
      <AppShell>
        <div className="empty-state" style={{ marginTop: 60 }}>
          <div className="empty-state-icon"><Plus size={28} /></div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
            Sign in to post
          </h3>
          <p style={{ fontSize: 13, marginBottom: 16 }}>You need an account to create listings.</p>
          <a href="/login" className="btn-primary" style={{ width: 'auto', padding: '10px 24px' }}>
            Sign In
          </a>
        </div>
      </AppShell>
    )
  }

  // Image handling
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 3 - images.length)
    if (files.length === 0) return
    setImages((prev) => [...prev, ...files].slice(0, 3))
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        setImagePreviews((prev) => [...prev, ev.target?.result as string].slice(0, 3))
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  // Upload images to Supabase Storage
  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = []
    for (const file of images) {
      const ext = file.name.split('.').pop()
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { data, error } = await supabase.storage
        .from('listing-images')
        .upload(path, file, { upsert: false })
      if (error) throw error
      const { data: urlData } = supabase.storage.from('listing-images').getPublicUrl(path)
      urls.push(urlData.publicUrl)
    }
    return urls
  }

  // Submit listing
  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!listingForm.location || !listingForm.size || !listingForm.price) {
      setError('Please fill in Location, Size, and Price.')
      return
    }
    const priceNum = parseFloat(listingForm.price.replace(/,/g, ''))
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid price.')
      return
    }

    setLoading(true)
    try {
      let imageUrls: string[] = []
      if (images.length > 0) imageUrls = await uploadImages()

      const { error } = await supabase.from('listings').insert({
        agent_id: user.id,
        purpose: listingForm.purpose,
        property_type: listingForm.property_type,
        location: listingForm.location,
        size: listingForm.size,
        price: priceNum,
        description: listingForm.description || null,
        images: imageUrls,
      })
      if (error) throw error
      router.push('/feed')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to post listing. Try again.')
    } finally {
      setLoading(false)
    }
  }

  // Submit buyer request
  const handleBuyerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!buyerForm.location_preference || !buyerForm.budget_max) {
      setError('Please fill in Location and Budget.')
      return
    }
    const budgetNum = parseFloat(buyerForm.budget_max.replace(/,/g, ''))
    if (isNaN(budgetNum) || budgetNum <= 0) {
      setError('Please enter a valid budget.')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase.from('buyer_requests').insert({
        agent_id: user.id,
        property_type: buyerForm.property_type,
        location_preference: buyerForm.location_preference,
        size_preference: buyerForm.size_preference || null,
        budget_max: budgetNum,
        urgency: buyerForm.urgency,
        notes: buyerForm.notes || null,
      })
      if (error) throw error
      router.push('/feed')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to post request. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const priceHint = getPriceHint(listingForm.price)
  const budgetHint = getPriceHint(buyerForm.budget_max)

  return (
    <AppShell>
      {/* Header */}
      <header className="page-header">
        <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Create Post</h1>
        <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
          Post instantly — reach every agent in the network
        </p>
        {/* Tab Switcher */}
        <div className="tab-bar" style={{ marginTop: 12 }} role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'listing'}
            className={`tab-item ${activeTab === 'listing' ? 'active' : ''}`}
            onClick={() => { setActiveTab('listing'); setError('') }}
            id="create-tab-listing"
          >
            🏠 Post Listing
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'buyer'}
            className={`tab-item ${activeTab === 'buyer' ? 'active' : ''}`}
            onClick={() => { setActiveTab('buyer'); setError('') }}
            id="create-tab-buyer"
          >
            🔍 Post Buyer Request
          </button>
        </div>
      </header>

      <div style={{ padding: '16px 12px 32px', maxWidth: 600, margin: '0 auto' }}>
        {error && (
          <div style={{
            background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 10,
            padding: '10px 14px', marginBottom: 14, fontSize: 13, color: '#991b1b',
          }}>
            {error}
          </div>
        )}

        {/* ===== LISTING FORM ===== */}
        {activeTab === 'listing' && (
          <form onSubmit={handleListingSubmit} noValidate>
            <div className="form-section">
              <h2 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>
                Property Details
              </h2>

              {/* Purpose + Type */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div>
                  <label className="label" htmlFor="listing-purpose">Purpose</label>
                  <select
                    id="listing-purpose"
                    className="select-field"
                    value={listingForm.purpose}
                    onChange={(e) => setListingForm({ ...listingForm, purpose: e.target.value })}
                  >
                    {PURPOSES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="listing-type">Property Type</label>
                  <select
                    id="listing-type"
                    className="select-field"
                    value={listingForm.property_type}
                    onChange={(e) => setListingForm({ ...listingForm, property_type: e.target.value })}
                  >
                    {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Location */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="listing-location">Location *</label>
                <select
                  id="listing-location"
                  className="select-field"
                  value={listingForm.location}
                  onChange={(e) => setListingForm({ ...listingForm, location: e.target.value })}
                  required
                >
                  <option value="">Select Karachi Area...</option>
                  {KARACHI_AREAS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>

              {/* Size */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="listing-size">Size *</label>
                <input
                  id="listing-size"
                  className="input-field"
                  type="text"
                  placeholder='e.g. "10 Marla", "240 Sq Yards", "1500 sqft"'
                  value={listingForm.size}
                  onChange={(e) => setListingForm({ ...listingForm, size: e.target.value })}
                  required
                />
              </div>

              {/* Price */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="listing-price">
                  Price (Rs.) *
                  {priceHint && (
                    <span style={{
                      marginLeft: 8, fontWeight: 700, color: '#059669',
                      fontSize: 13, background: '#d1fae5', padding: '1px 8px', borderRadius: 999,
                    }}>
                      {priceHint}
                    </span>
                  )}
                </label>
                <input
                  id="listing-price"
                  className="input-field"
                  type="number"
                  placeholder="Enter raw amount e.g. 15000000"
                  value={listingForm.price}
                  onChange={(e) => setListingForm({ ...listingForm, price: e.target.value })}
                  required
                  min={1}
                />
                <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  Tip: Type 15000000 for "1.5 Crore" · 7500000 for "75 Lakh"
                </p>
              </div>

              {/* Description */}
              <div>
                <label className="label" htmlFor="listing-desc">Description (optional)</label>
                <textarea
                  id="listing-desc"
                  className="input-field"
                  rows={3}
                  placeholder="Corner plot, facing park, gas available..."
                  value={listingForm.description}
                  onChange={(e) => setListingForm({ ...listingForm, description: e.target.value })}
                  style={{ resize: 'vertical', minHeight: 80 }}
                />
              </div>
            </div>

            {/* Image Upload */}
            <div className="form-section">
              <h2 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                Photos (optional, max 3)
              </h2>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
                Listings with photos get 3x more responses
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {imagePreviews.map((src, i) => (
                  <div key={i} style={{ position: 'relative', width: 80, height: 80 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Preview ${i + 1}`}
                      style={{ width: 80, height: 80, borderRadius: 10, objectFit: 'cover', border: '1px solid #e2e8f0' }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      style={{
                        position: 'absolute', top: -6, right: -6,
                        width: 20, height: 20, borderRadius: '50%',
                        background: '#ef4444', color: 'white', border: 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', padding: 0,
                      }}
                      aria-label={`Remove image ${i + 1}`}
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}

                {images.length < 3 && (
                  <label
                    htmlFor="image-upload"
                    style={{
                      width: 80, height: 80, borderRadius: 10,
                      border: '1.5px dashed #cbd5e1', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      gap: 4, color: '#94a3b8', fontSize: 11,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Upload size={18} />
                    Add Photo
                    <input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleImageSelect}
                    />
                  </label>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              id="listing-submit-btn"
            >
              {loading ? '⏳ Publishing...' : '🚀 Publish Listing'}
            </button>
          </form>
        )}

        {/* ===== BUYER REQUEST FORM ===== */}
        {activeTab === 'buyer' && (
          <form onSubmit={handleBuyerSubmit} noValidate>
            <div className="form-section">
              <h2 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>
                Buyer Requirement Details
              </h2>

              {/* Property Type */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="buyer-type">Property Type</label>
                <select
                  id="buyer-type"
                  className="select-field"
                  value={buyerForm.property_type}
                  onChange={(e) => setBuyerForm({ ...buyerForm, property_type: e.target.value })}
                >
                  {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              {/* Area Needed */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="buyer-location">Area Needed *</label>
                <select
                  id="buyer-location"
                  className="select-field"
                  value={buyerForm.location_preference}
                  onChange={(e) => setBuyerForm({ ...buyerForm, location_preference: e.target.value })}
                  required
                >
                  <option value="">Select preferred area...</option>
                  {KARACHI_AREAS.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>

              {/* Size Preference */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="buyer-size">Size Preference</label>
                <input
                  id="buyer-size"
                  className="input-field"
                  type="text"
                  placeholder='e.g. "10 Marla", "240 Sq Yards" or leave blank'
                  value={buyerForm.size_preference}
                  onChange={(e) => setBuyerForm({ ...buyerForm, size_preference: e.target.value })}
                />
              </div>

              {/* Max Budget */}
              <div style={{ marginBottom: 14 }}>
                <label className="label" htmlFor="buyer-budget">
                  Max Budget (Rs.) *
                  {budgetHint && (
                    <span style={{
                      marginLeft: 8, fontWeight: 700, color: '#1d4ed8',
                      fontSize: 13, background: '#dbeafe', padding: '1px 8px', borderRadius: 999,
                    }}>
                      {budgetHint}
                    </span>
                  )}
                </label>
                <input
                  id="buyer-budget"
                  className="input-field"
                  type="number"
                  placeholder="e.g. 25000000"
                  value={buyerForm.budget_max}
                  onChange={(e) => setBuyerForm({ ...buyerForm, budget_max: e.target.value })}
                  required
                  min={1}
                />
              </div>

              {/* Urgency */}
              <div style={{ marginBottom: 14 }}>
                <label className="label">Urgency Level</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {URGENCY_LEVELS.map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setBuyerForm({ ...buyerForm, urgency: level })}
                      style={{
                        flex: 1, padding: '10px 8px', borderRadius: 10, border: '1.5px solid',
                        fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease',
                        borderColor: buyerForm.urgency === level
                          ? level === 'High' ? '#ef4444' : level === 'Medium' ? '#f59e0b' : '#10b981'
                          : '#e2e8f0',
                        background: buyerForm.urgency === level
                          ? level === 'High' ? '#fee2e2' : level === 'Medium' ? '#fef3c7' : '#d1fae5'
                          : 'white',
                        color: buyerForm.urgency === level
                          ? level === 'High' ? '#991b1b' : level === 'Medium' ? '#92400e' : '#065f46'
                          : '#64748b',
                      }}
                      id={`urgency-${level.toLowerCase()}`}
                    >
                      {level === 'High' ? '🔴' : level === 'Medium' ? '🟡' : '🟢'} {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="label" htmlFor="buyer-notes">Additional Notes (optional)</label>
                <textarea
                  id="buyer-notes"
                  className="input-field"
                  rows={3}
                  placeholder="Ready to buy, need possession within 3 months, prefer corner plot..."
                  value={buyerForm.notes}
                  onChange={(e) => setBuyerForm({ ...buyerForm, notes: e.target.value })}
                  style={{ resize: 'vertical', minHeight: 80 }}
                />
              </div>
            </div>

            {/* Commission Split note */}
            <div style={{
              background: '#fffbeb', border: '1px solid #fde68a',
              borderRadius: 12, padding: '12px 14px', marginBottom: 14,
              fontSize: 13, color: '#92400e',
            }}>
              💼 <strong>Commission Split:</strong> Other agents who match your buyer will contact you on WhatsApp to split commission on the deal.
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              id="buyer-submit-btn"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}
            >
              {loading ? '⏳ Publishing...' : '🔍 Publish Buyer Request'}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  )
}
