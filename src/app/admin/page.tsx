'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/context/AuthContext'
import { Profile, Listing, BuyerRequest } from '@/lib/supabase/types'
import { formatPKR } from '@/lib/utils/currency'
import { timeAgo } from '@/lib/utils'
import AppShell from '@/components/layout/AppShell'
import { Shield, BadgeCheck, Trash2, Flag, ToggleLeft, ToggleRight, AlertTriangle } from 'lucide-react'

type AdminTab = 'listings' | 'buyers' | 'agents'

export default function AdminPage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, profile, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>('listings')
  const [listings, setListings] = useState<(Listing & { profiles: Pick<Profile, 'full_name'> })[]>([])
  const [buyers, setBuyers] = useState<(BuyerRequest & { profiles: Pick<Profile, 'full_name'> })[]>([])
  const [agents, setAgents] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading) return
    if (!user || !profile?.is_admin) {
      router.push('/feed')
      return
    }
    fetchAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, profile])

  const fetchAll = async () => {
    setLoading(true)
    const [listRes, buyerRes, agentRes] = await Promise.all([
      supabase.from('listings').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(100),
      supabase.from('buyer_requests').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(100),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(200),
    ])
    setListings((listRes.data as typeof listings) ?? [])
    setBuyers((buyerRes.data as typeof buyers) ?? [])
    setAgents(agentRes.data ?? [])
    setLoading(false)
  }

  const deleteListing = async (id: string) => {
    if (!confirm('Delete this listing?')) return
    setActionId(id)
    await supabase.from('listings').delete().eq('id', id)
    setListings((prev) => prev.filter((l) => l.id !== id))
    setActionId(null)
  }

  const deleteBuyer = async (id: string) => {
    if (!confirm('Delete this buyer request?')) return
    setActionId(id)
    await supabase.from('buyer_requests').delete().eq('id', id)
    setBuyers((prev) => prev.filter((b) => b.id !== id))
    setActionId(null)
  }

  const toggleVerified = async (agentId: string, currentVal: boolean) => {
    setActionId(agentId)
    await supabase.from('profiles').update({ is_verified: !currentVal }).eq('id', agentId)
    setAgents((prev) => prev.map((a) => a.id === agentId ? { ...a, is_verified: !currentVal } : a))
    setActionId(null)
  }

  if (authLoading) return null

  if (!profile?.is_admin) {
    return (
      <AppShell>
        <div className="empty-state" style={{ marginTop: 80 }}>
          <div className="empty-state-icon"><AlertTriangle size={28} /></div>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#334155' }}>Access Denied</h3>
          <p style={{ fontSize: 13, marginTop: 6 }}>Admin access required.</p>
        </div>
      </AppShell>
    )
  }

  const activeListings = listings.filter((l) => !l.is_closed)
  const activeBuyers = buyers.filter((b) => !b.is_closed)

  return (
    <AppShell>
      {/* Admin Header */}
      <header className="page-header" style={{ background: '#0f172a', borderBottom: '1px solid #1e293b' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 700, margin: '0 auto' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Shield size={18} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: 'white' }}>Admin Panel</h1>
            <p style={{ fontSize: 11, color: '#94a3b8' }}>Moderate content & manage agents</p>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex', gap: 12, marginTop: 14, maxWidth: 700, margin: '14px auto 0',
        }}>
          {[
            { label: 'Active Listings', value: activeListings.length, color: '#10b981' },
            { label: 'Buyer Requests', value: activeBuyers.length, color: '#3b82f6' },
            { label: 'Total Agents', value: agents.length, color: '#f59e0b' },
            { label: 'Verified', value: agents.filter(a => a.is_verified).length, color: '#8b5cf6' },
          ].map((stat) => (
            <div key={stat.label} style={{
              flex: 1, background: 'rgba(255,255,255,0.06)', borderRadius: 10,
              padding: '8px 10px', textAlign: 'center',
            }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 9, color: '#64748b', fontWeight: 600, letterSpacing: '0.04em', marginTop: 1 }}>
                {stat.label.toUpperCase()}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tab-bar" style={{ marginTop: 14, background: 'rgba(255,255,255,0.06)', maxWidth: 700 }}>
          {(['listings', 'buyers', 'agents'] as AdminTab[]).map((tab) => (
            <button
              key={tab}
              className={`tab-item ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
              style={{ color: activeTab === tab ? '#0f172a' : '#94a3b8' }}
              id={`admin-tab-${tab}`}
            >
              {tab === 'listings' ? `Listings (${activeListings.length})` : tab === 'buyers' ? `Buyers (${activeBuyers.length})` : `Agents (${agents.length})`}
            </button>
          ))}
        </div>
      </header>

      <div style={{ padding: '12px 12px 32px', maxWidth: 700, margin: '0 auto' }}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card" style={{ padding: 14, marginBottom: 10 }}>
              <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 12, width: '40%' }} />
            </div>
          ))
        ) : activeTab === 'listings' ? (
          activeListings.length === 0 ? (
            <div className="empty-state"><p>No active listings.</p></div>
          ) : (
            activeListings.map((listing) => (
              <div key={listing.id} className="card" style={{ padding: '14px 16px', marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                      {listing.size} {listing.property_type} — {listing.location}
                    </div>
                    <div style={{ fontSize: 13, color: '#059669', fontWeight: 700, marginTop: 2 }}>
                      {formatPKR(listing.price)} · {listing.purpose}
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                      By <strong>{listing.profiles?.full_name}</strong> · {timeAgo(listing.created_at)}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteListing(listing.id)}
                    disabled={actionId === listing.id}
                    className="btn-ghost"
                    style={{ color: '#ef4444', padding: '6px 10px', fontSize: 12, flexShrink: 0 }}
                    id={`admin-delete-listing-${listing.id}`}
                  >
                    <Trash2 size={14} />
                    {actionId === listing.id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))
          )
        ) : activeTab === 'buyers' ? (
          activeBuyers.length === 0 ? (
            <div className="empty-state"><p>No active buyer requests.</p></div>
          ) : (
            activeBuyers.map((req) => (
              <div key={req.id} className="card buyer-card" style={{ padding: '14px 16px 14px 20px', marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                      {req.property_type} in {req.location_preference}
                    </div>
                    <div style={{ fontSize: 13, color: '#1d4ed8', fontWeight: 700, marginTop: 2 }}>
                      Budget: {formatPKR(req.budget_max)} · {req.urgency} urgency
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                      By <strong>{req.profiles?.full_name}</strong> · {timeAgo(req.created_at)}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteBuyer(req.id)}
                    disabled={actionId === req.id}
                    className="btn-ghost"
                    style={{ color: '#ef4444', padding: '6px 10px', fontSize: 12, flexShrink: 0 }}
                    id={`admin-delete-buyer-${req.id}`}
                  >
                    <Trash2 size={14} />
                    {actionId === req.id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))
          )
        ) : (
          agents.map((agent) => (
            <div key={agent.id} className="card" style={{ padding: '14px 16px', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0,
                }}>
                  {agent.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {agent.full_name}
                    {agent.is_verified && <BadgeCheck size={15} style={{ color: '#059669' }} />}
                    {agent.is_admin && (
                      <span style={{ fontSize: 10, background: '#fee2e2', color: '#991b1b', padding: '1px 8px', borderRadius: 999, fontWeight: 700 }}>
                        ADMIN
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {agent.agency_name ?? 'Independent'} · {agent.phone_number ?? 'No phone'}
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                    Joined {timeAgo(agent.created_at)} · {agent.areas_of_operation?.length ?? 0} areas
                  </div>
                </div>
                {/* Verified toggle */}
                <button
                  onClick={() => toggleVerified(agent.id, agent.is_verified)}
                  disabled={actionId === agent.id}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                    color: agent.is_verified ? '#059669' : '#94a3b8',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                  }}
                  title={agent.is_verified ? 'Click to unverify' : 'Click to verify'}
                  id={`admin-verify-${agent.id}`}
                >
                  {agent.is_verified
                    ? <ToggleRight size={28} strokeWidth={1.5} />
                    : <ToggleLeft size={28} strokeWidth={1.5} />}
                  <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.04em' }}>
                    {agent.is_verified ? 'VERIFIED' : 'UNVERIFIED'}
                  </span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  )
}
