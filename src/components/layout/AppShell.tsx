'use client'

import MobileNav from './MobileNav'
import Sidebar from './Sidebar'

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main className="main-content">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />
    </>
  )
}
