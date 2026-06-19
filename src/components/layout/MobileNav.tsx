'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Plus, Users, User } from 'lucide-react'

const navItems = [
  { href: '/feed',    label: 'Feed',    icon: Home },
  { href: '/agents',  label: 'Agents',  icon: Users },
  { href: '/profile', label: 'Profile', icon: User },
]

export default function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="bottom-nav md:hidden" role="navigation" aria-label="Main navigation">
      {/* Feed */}
      <Link
        href="/feed"
        className={`nav-item ${pathname === '/feed' ? 'active' : ''}`}
        aria-current={pathname === '/feed' ? 'page' : undefined}
      >
        <span className="nav-icon-bg">
          <Home size={20} strokeWidth={pathname === '/feed' ? 2.5 : 1.8} />
        </span>
        <span>Feed</span>
      </Link>

      {/* Agents */}
      <Link
        href="/agents"
        className={`nav-item ${pathname === '/agents' ? 'active' : ''}`}
        aria-current={pathname === '/agents' ? 'page' : undefined}
      >
        <span className="nav-icon-bg">
          <Users size={20} strokeWidth={pathname === '/agents' ? 2.5 : 1.8} />
        </span>
        <span>Agents</span>
      </Link>

      {/* Create — center prominent button */}
      <Link
        href="/create"
        className="nav-item"
        aria-label="Create new post"
      >
        <span className="nav-create">
          <Plus size={22} strokeWidth={2.5} />
        </span>
        <span style={{ marginTop: 2 }}>Post</span>
      </Link>

      {/* Profile */}
      <Link
        href="/profile"
        className={`nav-item ${pathname === '/profile' ? 'active' : ''}`}
        aria-current={pathname === '/profile' ? 'page' : undefined}
      >
        <span className="nav-icon-bg">
          <User size={20} strokeWidth={pathname === '/profile' ? 2.5 : 1.8} />
        </span>
        <span>Profile</span>
      </Link>
    </nav>
  )
}
