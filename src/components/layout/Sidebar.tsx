'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Plus, Users, User, Shield, Building2 } from 'lucide-react'
import { useAuth } from '@/lib/context/AuthContext'

export default function Sidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()

  const navItems = [
    { href: '/feed',    label: 'Network Feed', icon: Home },
    { href: '/agents',  label: 'Agent Directory', icon: Users },
    { href: '/profile', label: 'My Profile', icon: User },
    ...(profile?.is_admin ? [{ href: '/admin', label: 'Admin Panel', icon: Shield }] : []),
  ]

  return (
    <aside className="sidebar hidden md:flex" role="navigation" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        <Link href="/feed" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Building2 size={20} color="white" strokeWidth={2} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a', lineHeight: 1.2 }}>
                Agent Network
              </div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>
                Karachi
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Create Post CTA */}
      <div style={{ padding: '12px 12px 0' }}>
        <Link href="/create" className="sidebar-create" id="sidebar-create-post">
          <Plus size={18} strokeWidth={2.5} />
          Post a Listing
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Profile footer */}
      {profile && (
        <div style={{
          borderTop: '1px solid #e2e8f0',
          padding: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, color: 'white', fontWeight: 700, fontSize: 14,
            }}>
              {profile.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.full_name}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile.agency_name ?? 'Independent Broker'}
              </div>
            </div>
          </div>
          <button
            onClick={signOut}
            className="btn-ghost"
            style={{ width: '100%', fontSize: 13 }}
            id="sidebar-sign-out"
          >
            Sign Out
          </button>
        </div>
      )}
    </aside>
  )
}
