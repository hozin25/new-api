/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useEffect, useState } from 'react'
import { Link, useMatches } from '@tanstack/react-router'
import { Bell, Menu, Search, Settings, User } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Props for the dark-theme AppHeader.
 */
export interface AppHeaderProps {
  /** Toggle the mobile sidebar from the header's hamburger button */
  onToggleSidebar?: () => void
  /** Optional extra class on the outermost element */
  className?: string
}

/** A single circular 40x40 action button used in the header's right section. */
function ActionButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-label={label}
      className={cn(
        'relative grid h-10 w-10 place-items-center rounded-full',
        'text-[var(--text-secondary)] transition-colors duration-200 ease-out',
        'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
      )}
    >
      {children}
    </button>
  )
}

/**
 * Dark-theme sticky application header.
 *
 * Layout:
 *   - Left: mobile sidebar toggle (lg:hidden) + breadcrumbs (Home / Current)
 *   - Right: search, notifications (with unread badge), user avatar, settings
 *
 * The header is 64px tall (h-16), sticky to the top with z-40, uses a glass
 * background with backdrop blur, and gains a shadow once the page is scrolled.
 */
export function AppHeader({ onToggleSidebar, className }: AppHeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  // Add a drop shadow once the user scrolls past the header's top edge.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Build breadcrumbs from Tanstack Router matches. Each match may carry a
  // `crumb` static prop (string) or a `crumb` function returning a string.
  const matches = useMatches()
  const crumbs = matches
    .map((match) => {
      const ctx = match.context as { crumb?: string | (() => string | undefined) } | undefined
      const staticCrumb = (match.staticData as { crumb?: string } | undefined)?.crumb
      const dynamicCrumb =
        typeof ctx?.crumb === 'function'
          ? (ctx.crumb as () => string | undefined)()
          : ctx?.crumb
      return dynamicCrumb ?? staticCrumb
    })
    .filter((c): c is string => typeof c === 'string' && c.length > 0)

  const [unreadCount] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-16 items-center justify-between gap-2 px-4',
        'border-b border-[var(--bg-border)]',
        'bg-[var(--bg-glass)] backdrop-blur-xl',
        'transition-shadow duration-200 ease-out',
        scrolled && 'shadow-[var(--shadow-md)]',
        className
      )}
      style={{ height: 'var(--app-header-height)' }}
    >
      {/* Left section: mobile toggle + breadcrumbs */}
      <div className='flex min-w-0 items-center gap-2'>
        <button
          type='button'
          onClick={onToggleSidebar}
          aria-label='Toggle sidebar'
          className={cn(
            'grid h-10 w-10 place-items-center rounded-full lg:hidden',
            'text-[var(--text-secondary)] transition-colors duration-200 ease-out',
            'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
          )}
        >
          <Menu className='h-5 w-5' aria-hidden='true' />
        </button>

        <nav aria-label='Breadcrumb' className='flex min-w-0 items-center gap-2 text-sm'>
          <Link
            to='/dashboard'
            className={cn(
              'shrink-0 transition-colors duration-200 ease-out hover:text-[var(--text-primary)]',
              crumbs.length === 0
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)]'
            )}
          >
            Home
          </Link>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1
            return (
              <span key={`${crumb}-${index}`} className='flex min-w-0 items-center gap-2'>
                <span className='text-[var(--text-tertiary)]' aria-hidden='true'>
                  /
                </span>
                <span
                  className={cn(
                    'truncate',
                    isLast
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {crumb}
                </span>
              </span>
            )
          })}
        </nav>
      </div>

      {/* Right section: search, notifications, user, settings */}
      <div className='flex shrink-0 items-center gap-1'>
        <ActionButton label='Search'>
          <Search className='h-5 w-5' aria-hidden='true' />
        </ActionButton>

        <ActionButton label='Notifications'>
          <Bell className='h-5 w-5' aria-hidden='true' />
          {unreadCount > 0 && (
            <span
              className={cn(
                'absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1',
                'bg-[var(--accent-danger)] text-[10px] font-semibold text-white',
                'shadow-[var(--shadow-glow-danger)]'
              )}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </ActionButton>

        <ActionButton label='Account' onClick={() => setUserMenuOpen((open) => !open)}>
          <User className='h-5 w-5' aria-hidden='true' />
          {userMenuOpen && (
            <span
              role='menu'
              className={cn(
                'absolute right-0 top-12 z-50 w-48 overflow-hidden rounded-md',
                'border border-[var(--bg-border)] bg-[var(--bg-elevated)]',
                'shadow-[var(--shadow-lg)]'
              )}
            >
              <div className='px-4 py-3 text-sm text-[var(--text-secondary)]'>
                Signed in as User
              </div>
              <div className='border-t border-[var(--bg-border)]'>
                <Link
                  to='/system-settings'
                  className='block px-4 py-2 text-sm text-[var(--text-secondary)] transition-colors duration-200 ease-out hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                  onClick={() => setUserMenuOpen(false)}
                >
                  Settings
                </Link>
              </div>
            </span>
          )}
        </ActionButton>

        <ActionButton label='Settings'>
          <Settings className='h-5 w-5' aria-hidden='true' />
        </ActionButton>
      </div>
    </header>
  )
}

export default AppHeader