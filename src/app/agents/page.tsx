'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/supabase/types'
import AppShell from '@/components/layout/AppShell'
import { Search, UserPlus, CheckCircle, Users, BadgeCheck } from 'lucide-react'
import { KARACHI_AREAS } from '@/lib/utils'
import { useAuth } from '@/lib/context/AuthContext'

type AgentWithStats = Profile & { listing_count: number }

export default function AgentsPage() {
  const supabase = createClient()
  const { user } = useAuth()
  const [agents, setAgents] = useState<AgentWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [areaFilter, setAreaFilter] = useState('')
  const [connections, setConnections] = useState<Record<string, string>>({}) // receiverId → status
  const [sendingTo, setSendingTo] = useState<string | null>(null)

  useEffect(() => {
    fetchAgents()
    if (user) fetchConnections()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [areaFilter])

  const fetchAgents = async () => {
    setLoading(true)
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (areaFilter) {
      query = query.contains('areas_of_operation', [areaFilter])
    }
    const { data } = await query.limit(50)

    // Get listing counts
    const agentsWithStats: AgentWithStats[] = await Promise.all(
      (data ?? []).map(async (agent: any) => {
        const { count } = await supabase
          .from('listings')
          .select('*', { count: 'exact', head: true })
          .eq('agent_id', agent.id)
          .eq('is_closed', false)
        return { ...agent, listing_count: count ?? 0 }
      })
    )
    setAgents(agentsWithStats)
    setLoading(false)
  }

  const fetchConnections = async () => {
    if (!user) return
    const { data } = await supabase
      .from('connections')
      .select('receiver_id, status')
      .eq('sender_id', user.id)
    const map: Record<string, string> = {}
    ;(data ?? []).forEach((c: any) => { map[c.receiver_id] = c.status })
    setConnections(map)
  }

  const sendConnection = async (receiverId: string) => {
    if (!user) return
    setSendingTo(receiverId)
    await supabase.from('connections').insert({ sender_id: user.id, receiver_id: receiverId })
    setConnections((prev) => ({ ...prev, [receiverId]: 'pending' }))
    setSendingTo(null)
  }

  const filtered = agents.filter((a) => {
    if (user && a.id === user.id) return false // hide self
    if (!search) return true
    const s = search.toLowerCase()
    return (
      a.full_name?.toLowerCase().includes(s) ||
      a.agency_name?.toLowerCase().includes(s) ||
      a.areas_of_operation?.some((area) => area.toLowerCase().includes(s))
    )
  })

  return (
    <AppShell>
      {/* Header */}
      <header className="page-header">
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>Agent Directory</h1>
          <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
            {agents.length} active brokers in Karachi
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 10 }}>
          <Search size={15} style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
            color: '#94a3b8', pointerEvents: 'none',
          }} />
          <input
            className="input-field"
            type="search"
            placeholder="Search by name, agency, or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 36 }}
            id="agents-search"
          />
        </div>

        {/* Area filter */}
        <select
          className="select-field"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          id="agents-area-filter"
          aria-label="Filter agents by area"
        >
          <option value="">All Areas</option>
          {KARACHI_AREAS.map((a) => <option key={a}>{a}</option>)}
        </select>
      </header>

      {/* Agent Grid */}
      <div style={{ padding: '12px 12px 24px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 6 }} />
                    <div className="skeleton" style={{ height: 12, width: '50%' }} />
                  </div>
                </div>
                <div className="skeleton" style={{ height: 36, borderRadius: 10 }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Users size={28} /></div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
              No agents found
            </h3>
            <p style={{ fontSize: 13 }}>Try a different search or area filter.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {filtered.map((agent) => {
              const connStatus = connections[agent.id]
              return (
                <div key={agent.id} className="card fade-in-up" style={{ padding: 16 }}>
                  {/* Agent header */}
                  <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #10b981, #059669)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: 18, flexShrink: 0,
                    }}>
                      {agent.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {agent.full_name}
                        </span>
                        {agent.is_verified && (
                          <BadgeCheck size={15} style={{ color: '#059669', flexShrink: 0 }} aria-label="Verified" />
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 1 }}>
                        {agent.agency_name ?? 'Independent Broker'}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{
                    display: 'flex', gap: 12, marginBottom: 12,
                    background: '#f8fafc', borderRadius: 10, padding: '8px 12px',
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#059669' }}>
                        {agent.listing_count}
                      </div>
                      <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500 }}>LISTINGS</div>
                    </div>
                    <div style={{ width: 1, background: '#e2e8f0' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500, marginBottom: 3 }}>AREAS</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {(agent.areas_of_operation ?? []).slice(0, 3).map((area) => (
                          <span key={area} style={{
                            fontSize: 10, background: '#d1fae5', color: '#047857',
                            padding: '1px 6px', borderRadius: 999, fontWeight: 500,
                          }}>
                            {area.replace('DHA Phase ', 'DHA P').replace('Gulshan-e-Iqbal', 'Gulshan')}
                          </span>
                        ))}
                        {(agent.areas_of_operation?.length ?? 0) > 3 && (
                          <span style={{ fontSize: 10, color: '#94a3b8' }}>
                            +{agent.areas_of_operation!.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    {agent.phone_number && (
                      <a
                        href={`https://wa.me/${agent.phone_number.replace(/\D/g, '')}?text=${encodeURIComponent(`AoA! I found you on the Karachi Agent Network. Let's connect!`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-whatsapp"
                        style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                        id={`wa-agent-${agent.id}`}
                      >
                        <WhatsAppIcon />
                        WhatsApp
                      </a>
                    )}
                    {user && (
                      connStatus === 'accepted' ? (
                        <div className="btn-outline" style={{ flex: 1, fontSize: 12, padding: '8px 10px', cursor: 'default' }}>
                          <CheckCircle size={13} style={{ color: '#059669' }} />
                          Connected
                        </div>
                      ) : connStatus === 'pending' ? (
                        <div className="btn-ghost" style={{ flex: 1, fontSize: 12, padding: '8px 10px', cursor: 'default' }}>
                          ⏳ Pending
                        </div>
                      ) : (
                        <button
                          onClick={() => sendConnection(agent.id)}
                          className="btn-outline"
                          style={{ flex: 1, fontSize: 12, padding: '8px 10px' }}
                          disabled={sendingTo === agent.id}
                          id={`connect-${agent.id}`}
                        >
                          <UserPlus size={13} />
                          {sendingTo === agent.id ? '...' : 'Add'}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </AppShell>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
    </svg>
  )
}
