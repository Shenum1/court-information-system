'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { cn, getRoleLabel } from '@/lib/utils'
import { LayoutDashboard, Ticket, PlusCircle, LogOut, Scale, ChevronRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { User } from '@/types'

const navItems = [
  { href: '/dashboard',      label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/tickets',        label: 'All Tickets',  icon: Ticket },
  { href: '/create-ticket',  label: 'New Ticket',   icon: PlusCircle },
]

function SidebarContent({
  pathname,
  profile,
  onNavigate,
  onSignOut,
}: {
  pathname: string
  profile: User | null
  onNavigate: () => void
  onSignOut: () => void
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gold-400 rounded-lg flex items-center justify-center flex-shrink-0">
            <Scale className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">Court of Appeal</p>
            <p className="text-neutral-400 text-xs">IT Service Management</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-widest px-3 mb-3">
          Navigation
        </p>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-gold-400/20 text-gold-400 border-r-2 border-gold-400'
                  : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
              {active && <ChevronRight className="w-3 h-3 ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-neutral-800">
        <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-neutral-800 mb-2">
          <div className="w-8 h-8 rounded-full bg-gold-400 flex items-center justify-center flex-shrink-0">
            <span className="text-black font-bold text-sm">
              {profile?.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{profile?.name || 'User'}</p>
            <p className="text-neutral-400 text-xs">{getRoleLabel(profile?.role || '')}</p>
          </div>
        </div>
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-950/20 text-sm transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const pathname  = usePathname()
  const router    = useRouter()
  const { profile, signOut } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <>
      <aside className="hidden lg:flex w-64 bg-black flex-col fixed inset-y-0 left-0 z-30 border-r border-neutral-800">
        <SidebarContent
          pathname={pathname}
          profile={profile}
          onNavigate={() => setMobileOpen(false)}
          onSignOut={handleSignOut}
        />
      </aside>

      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-black text-white shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-black flex flex-col border-r border-neutral-800">
            <SidebarContent
              pathname={pathname}
              profile={profile}
              onNavigate={() => setMobileOpen(false)}
              onSignOut={handleSignOut}
            />
          </aside>
        </div>
      )}
    </>
  )
}
