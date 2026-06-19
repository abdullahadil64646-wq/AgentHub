'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/context/AuthContext'
import { Listing, BuyerRequest } from '@/lib/supabase/types'
import { formatPKR } from '@/lib/utils/currency'
import { timeAgo } from '@/lib/utils'
import AppShell from '@/components/layout/AppShell'
import { BadgeCheck, Trash2, CheckSquare, MapPin, Home, Search, LogOut } from 'lucide-react'

type ProfileTab = 'listings' | 'buyers'

export default function ProfilePage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, profile, signOut, refreshProfile } = useAuth()
  const [activeTab, setActiveTab] = useState<ProfileTab>('listings')
  const [listings, setListings] = useState<Listing[]>([])
  const [buyers, setBuyers] = useState<BuyerRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (!user) { router.push('/login'); return }
    fetchMyPosts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const fetchMyPosts = async () => {
    if (!user) return
    setLoading(true)
    const [listRes, buyerRes] = await Promise.all([
      supabase.from('listings').select('*').eq('agent_id', user.id).order('created_at', { ascending: false }),
      supabase.from('buyer_requests').select('*').eq('agent_id', user.id).order('created_at', { ascending: false }),
    ])
    setListings(listRes.data ?? [])
    setBuyers(buyerRes.data ?? [])
    setLoading(false)
  }

  const markClosed = async (table: 'listings' | 'buyer_requests', id: string) => {
    setActionLoading(id)
    await supabase.from(table).update({ is_closed: true }).eq('id', id)
    await fetchMyPosts()
    setActionLoading(null)
  }

  const deletePost = async (table: 'listings' | 'buyer_requests', id: string) => {
    if (!confirm('Delete this post permanently?')) return
    setActionLoading(id)
    await supabase.from(table).delete().eq('id', id)
    await fetchMyPosts()
    setActionLoading(null)
  }

  if (!user || !profile) {
    return (
      <AppShell>
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon"><Home size={28} /></div>
          <p style={{ fontSize: 14 }}>Loading profile...</p>
        </div>
      </AppShell>
    )
  }

  const activeListings = listings.filter((l) => !l.is_closed)
  const closedListings = listings.filter((l) => l.is_closed)

  return (
    <AppShell>
      {/* Profile Card */}
      <div style={{ background: 'linear-gradient(135deg, #059669, #047857)', padding: '28px 20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 600, margin: '0 auto' }}>
          {/* Avatar */}
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(255,255,255,0.25)',
            border: '3px solid rgba(255,255,255,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 800, fontSize: 26, flexShrink: 0,
          }}>
            {profile.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: 'white', margin: 0 }}>
                {profile.full_name}
              </h1>
              {profile.is_verified && (
                <BadgeCheck size={20} style={{ color: '#a7f3d0', flexShrink: 0 }} aria-label="Verified" />
              )}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
              {profile.agency_name ?? 'Independent Broker'}
            </div>
            {profile.phone_number && (
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
                📱 {profile.phone_number}
              </div>
            )}
          </div>
          <button
            onClick={signOut}
            className="btn-ghost"
            style={{ color: 'rgba(255,255,255,0.8)', padding: 8 }}
            aria-label="Sign out"
            id="profile-sign-out"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Verified / Unverified status */}
        <div style={{ maxWidth: 600, margin: '12px auto 0' }}>
          {profile.is_verified ? (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.15)', borderRadius: 999,
              padding: '4px 12px', fontSize: 12, color: 'white', fontWeight: 600,
            }}>
              <BadgeCheck size={13} /> Verified Agent
            </div>
          ) : (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.1)', borderRadius: 999,
              padding: '4px 12px', fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 500,
            }}>
              ⏳ Verification Pending
            </div>
          )}
        </div>

        {/* Areas of operation */}
        {profile.areas_of_operation && profile.areas_of_operation.length > 0 && (
          <div style={{ maxWidth: 600, margin: '10px auto 0', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {profile.areas_of_operation.map((area) => (
              <span key={area} style={{
                fontSize: 11, background: 'rgba(255,255,255,0.2)', color: 'white',
                padding: '3px 10px', borderRadius: 999, fontWeight: 500,
              }}>
                {area}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div style={{
        background: 'white', borderBottom: '1px solid #e2e8f0',
        display: 'flex', maxWidth: 600, margin: '0 auto',
      }}>
        {[
          { label: 'Active Listings', value: activeListings.length },
          { label: 'Buyer Requests', value: buyers.filter(b => !b.is_closed).length },
          { label: 'Closed/Sold', value: closedListings.length },
        ].map((stat, i) => (
          <div key={i} style={{
            flex: 1, textAlign: 'center', padding: '14px 8px',
            borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#059669' }}>{stat.value}</div>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500, marginTop: 1 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* My Posts Tabs */}
      <div style={{ padding: '12px 12px 0', maxWidth: 600, margin: '0 auto' }}>
        <div className="tab-bar" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'listings'}
            className={`tab-item ${activeTab === 'listings' ? 'active' : ''}`}
            onClick={() => setActiveTab('listings')}
            id="profile-tab-listings"
          >
            🏠 My Listings ({listings.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'buyers'}
            className={`tab-item ${activeTab === 'buyers' ? 'active' : ''}`}
            onClick={() => setActiveTab('buyers')}
            id="profile-tab-buyers"
          >
            🔍 Buyer Requests ({buyers.length})
          </button>
        </div>
      </div>

      {/* Posts List */}
      <div style={{ padding: '12px 12px 32px', maxWidth: 600, margin: '0 auto' }}>
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card" style={{ padding: 16, marginBottom: 10 }}>
              <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '40%' }} />
            </div>
          ))
        ) : activeTab === 'listings' ? (
          listings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Home size={28} /></div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: '#334155', marginBottom: 6 }}>No listings yet</h3>
              <a href="/create" className="btn-primary" style={{ width: 'auto', padding: '10px 20px', marginTop: 8 }}>
                Post Your First Listing
              </a>
            </div>
          ) : (
            listings.map((listing) => (
              <div key={listing.id} className="card" style={{
                padding: '14px 14px 14px 18px', marginBottom: 10,
                opacity: listing.is_closed ? 0.6 : 1,
                position: 'relative', overflow: 'hidden',
              }}>
                {listing.is_closed && (
                  <div style={{
                    position: 'absolute', top: 0, right: 0,
                    background: '#64748b', color: 'white',
                    fontSize: 10, fontWeight: 700, padding: '2px 10px',
                    borderRadius: '0 0 0 10px', letterSpacing: '0.05em',
                  }}>
                    CLOSED
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                      {listing.size} {listing.property_type} — {listing.purpose}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={11} style={{ color: '#10b981' }} /> {listing.location}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#059669', flexShrink: 0 }}>
                    {formatPKR(listing.price)}
                  </div>
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 10 }}>
                  Posted {timeAgo(listing.created_at)}
                </div>
                {!listing.is_closed && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => markClosed('listings', listing.id)}
                      disabled={actionLoading === listing.id}
                      className="btn-outline"
                      style={{ flex: 1, fontSize: 12, padding: '7px 10px' }}
                      id={`close-listing-${listing.id}`}
                    >
                      <CheckSquare size={13} />
                      Mark as Sold/Closed
                    </button>
                    <button
                      onClick={() => deletePost('listings', listing.id)}
                      disabled={actionLoading === listing.id}
                      className="btn-ghost"
                      style={{ padding: '7px 12px', color: '#ef4444' }}
                      aria-label="Delete listing"
                      id={`delete-listing-${listing.id}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))
          )
        ) : (
          buyers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Search size={28} /></div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: '#334155', marginBottom: 6 }}>No buyer requests yet</h3>
              <a href="/create" className="btn-primary" style={{
                width: 'auto', padding: '10px 20px', marginTop: 8,
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              }}>
                Post Buyer Requirement
              </a>
            </div>
          ) : (
            buyers.map((req) => (
              <div key={req.id} className="card" style={{
                padding: '14px 14px 14px 18px', marginBottom: 10,
                opacity: req.is_closed ? 0.6 : 1,
                background: req.is_closed ? 'white' : 'linear-gradient(135deg, #f0f9ff 0%, #ffffff 100%)',
                borderColor: req.is_closed ? '#e2e8f0' : '#bfdbfe',
                position: 'relative', overflow: 'hidden',
              }}>
                {req.is_closed && (
                  <div style={{
                    position: 'absolute', top: 0, right: 0,
                    background: '#64748b', color: 'white',
                    fontSize: 10, fontWeight: 700, padding: '2px 10px',
                    borderRadius: '0 0 0 10px', letterSpacing: '0.05em',
                  }}>
                    CLOSED
                  </div>
                )}
                <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', marginBottom: 4 }}>
                  {req.size_preference} {req.property_type} in {req.location_preference}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#1d4ed8', marginBottom: 4 }}>
                  Budget: {formatPKR(req.budget_max)}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 10 }}>
                  {req.urgency} Urgency · Posted {timeAgo(req.created_at)}
                </div>
                {!req.is_closed && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => markClosed('buyer_requests', req.id)}
                      disabled={actionLoading === req.id}
                      className="btn-outline"
                      style={{ flex: 1, fontSize: 12, padding: '7px 10px', borderColor: '#3b82f6', color: '#1d4ed8' }}
                      id={`close-buyer-${req.id}`}
                    >
                      <CheckSquare size={13} />
                      Mark as Fulfilled
                    </button>
                    <button
                      onClick={() => deletePost('buyer_requests', req.id)}
                      disabled={actionLoading === req.id}
                      className="btn-ghost"
                      style={{ padding: '7px 12px', color: '#ef4444' }}
                      aria-label="Delete buyer request"
                      id={`delete-buyer-${req.id}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))
          )
        )}
      </div>
    </AppShell>
  )
}
