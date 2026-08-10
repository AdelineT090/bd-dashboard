'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import SignOutButton from './_components/SignOutButton'

const NAV_ITEMS = [
  { href: '/', label: 'Summary' },
  { href: '/activities', label: 'Activities' },
  { href: '/todo', label: 'To-Do' },
  { href: '/recommended', label: 'Recommended' },
  { href: '/contacts', label: 'Contacts' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 bg-zinc-900 px-6 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-semibold tracking-tight">BD Dashboard</span>
          <SignOutButton />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <nav className="mb-6 flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
          {NAV_ITEMS.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'bg-white text-black' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <main>{children}</main>
      </div>
    </div>
  )
}
