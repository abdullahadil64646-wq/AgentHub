'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Search, SlidersHorizontal, RefreshCw, Wifi, WifiOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ListingWithAgent, BuyerRequestWithAgent } from '@/lib/supabase/types'
import ListingCard from '@/components/feed/ListingCard'
import BuyerRequestCard from '@/components/feed/BuyerRequestCard'
import AppShell from '@/components/layout/AppShell'
import { KARACHI_AREAS } from '@/lib/utils'

type Tab = 'all' | 'listings' | 'buyers'
type FeedItem =
  | { kind: 'listing'; data: ListingWithAgent; created_at: string }
  | { kind: 'buyer'; data: BuyerRequestWithAgent; created_at: string }

const PAGE_SIZE = 20

export default function FeedPage() {
  const supabase = createClient()
  const [activeTab, setActiveTab] = useState<Tab>('all')
  const [areaFilter, setAreaFilter] = useState('')
  const [listings, setListings] = useState<ListingWithAgent[]>([])
  const [buyers, setBuyers] = useState<BuyerRequestWithAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [isOnline, setIsOnline] = useState(true)
  const [newItemCount, setNewItemCount] = useState(0)
  const realtimeRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setLoading(true)
    setNewItemCount(0)

    const baseListingQuery = supabase
      .from('listings')
      .select('*, profiles(full_name, agency_name, phone_number, is_verified)')
      .eq('is_closed', false)
      .order('created_at', { ascending: false })
      .limit(PAGE_SIZE)

    const baseBuyerQuery = supabase
      .from('buyer_requests')
      .select('*, profiles(full_name, agency_name, phone_number, is_verified)')
      .eq('is_closed', false)
      .order('created_at', { ascending: false })
      .limit(PAGE_SIZE)

    const [listingRes, buyerRes] = await Promise.all([
      areaFilter
        ? baseListingQuery.ilike('location', `%${areaFilter}%`)
        : baseListingQuery,
      areaFilter
        ? baseBuyerQuery.ilike('location_preference', `%${areaFilter}%`)
        : baseBuyerQuery,
    ])

    setListings((listingRes.data as ListingWithAgent[]) ?? [])
    setBuyers((buyerRes.data as BuyerRequestWithAgent[]) ?? [])
    setLoading(false)
  }, [areaFilter, supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Supabase Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('feed-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'listings' }, (payload: any) => {
        setNewItemCount((n: number) => n + 1)
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'buyer_requests' }, (payload: any) => {
        setNewItemCount((n: number) => n + 1)
      })
      .subscribe((status: string) => {
        setIsOnline(status === 'SUBSCRIBED')
      })

    realtimeRef.current = channel
    return () => { supabase.removeChannel(channel) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Build combined feed
  const feedItems: FeedItem[] = []
  if (activeTab === 'all' || activeTab === 'listings') {
    listings.forEach((l) => feedItems.push({ kind: 'listing', data: l, created_at: l.created_at }))
  }
  if (activeTab === 'all' || activeTab === 'buyers') {
    buyers.forEach((b) => feedItems.push({ kind: 'buyer', data: b, created_at: b.created_at }))
  }
  // Sort combined feed by time (newest first)
  feedItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return (
    <AppShell>
      {/* Page Header */}
      <header className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
              Network Feed
            </h1>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
              Karachi Real Estate — Live
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Online indicator */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 11, color: isOnline ? '#059669' : '#94a3b8',
            }}>
              {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
              {isOnline ? 'Live' : 'Offline'}
            </div>
            <button
              onClick={fetchData}
              className="btn-ghost"
              aria-label="Refresh feed"
              id="feed-refresh-btn"
              style={{ padding: '6px' }}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* New items toast */}
        {newItemCount > 0 && (
          <button
            onClick={fetchData}
            style={{
              width: '100%', padding: '8px 14px', marginBottom: 10,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white', border: 'none', borderRadius: 10,
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              animation: 'fadeInUp 0.3s ease both',
            }}
            id="feed-new-items-btn"
          >
            <RefreshCw size={13} />
            {newItemCount} new post{newItemCount > 1 ? 's' : ''} — tap to refresh
          </button>
        )}

        {/* Area Filter */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <Search size={15} style={{
              position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
              color: '#94a3b8', pointerEvents: 'none',
            }} />
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="select-field"
              style={{ paddingLeft: 32 }}
              id="feed-area-filter"
              aria-label="Filter by area"
            >
              <option value="">All Areas in Karachi</option>
              {KARACHI_AREAS.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>
          {areaFilter && (
            <button
              onClick={() => setAreaFilter('')}
              className="btn-outline"
              style={{ padding: '8px 12px', fontSize: 12 }}
              id="feed-clear-filter"
            >
              Clear
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="tab-bar" role="tablist" aria-label="Feed tabs">
          {(['all', 'listings', 'buyers'] as Tab[]).map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`tab-item ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
              id={`feed-tab-${tab}`}
            >
              {tab === 'all' ? 'All Posts' : tab === 'listings' ? 'Listings' : 'Buyer Requests'}
            </button>
          ))}
        </div>
      </header>

      {/* Feed Content */}
      <div style={{ padding: '12px 12px 24px', maxWidth: 640, margin: '0 auto' }}>
        {loading ? (
          // Skeleton loading
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card" style={{ padding: 20, marginBottom: 12, opacity: 1 - i * 0.2 }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                <div className="skeleton" style={{ width: 38, height: 38, borderRadius: '50%' }} />
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 6 }} />
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                </div>
              </div>
              <div className="skeleton" style={{ height: 20, width: '80%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 40, borderRadius: 12 }} />
            </div>
          ))
        ) : feedItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Search size={28} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
              No posts yet
            </h3>
            <p style={{ fontSize: 13, maxWidth: 240 }}>
              {areaFilter
                ? `No listings found in ${areaFilter}. Try a different area.`
                : 'Be the first to post a listing or buyer requirement!'}
            </p>
          </div>
        ) : (
          feedItems.map((item, idx) => (
            <div key={item.kind === 'listing' ? item.data.id : item.data.id} style={{ marginBottom: 12 }}>
              {item.kind === 'listing' ? (
                <ListingCard listing={item.data} />
              ) : (
                <BuyerRequestCard request={item.data} />
              )}
            </div>
          ))
        )}
      </div>
    </AppShell>
  )
}
