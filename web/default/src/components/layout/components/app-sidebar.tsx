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
import { useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import {
  Blocks,
  ChevronsLeft,
  ChevronsRight,
  Key,
  LayoutDashboard,
  ScrollText,
  Settings,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Navigation item descriptor for the dark-theme sidebar.
 */
interface NavItem {
  /** Visible label, already localized */
  title: string
  /** Route path matched against the current location */
  to: string
  /** lucide-react icon component */
  icon: LucideIcon
}

/**
 * Props for the dark-theme AppSidebar.
 */
export interface AppSidebarProps {
  /** Optional controlled collapsed state */
  collapsed?: boolean
  /** Optional controlled collapse toggle */
  onToggle?: () => void
  /** Optional extra class on the outermost element */
  className?: string
}

const NAV_ITEMS: NavItem[] = [
  { title: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { title: 'Channels', to: '/channels', icon: Zap },
  { title: 'Keys', to: '/keys', icon: Key },
  { title: 'Models', to: '/models', icon: Blocks },
  { title: 'Users', to: '/users', icon: Users },
  { title: 'Logs', to: '/logs', icon: ScrollText },
  { title: 'Settings', to: '/settings', icon: Settings },
]

/**
 * Determine whether a nav item is active for the given pathname.
 * A route is active when the pathname equals it or starts with it
 * followed by a trailing slash (so `/channels/123` activates Channels).
 */
function isActivePath(pathname: string, to: string): boolean {
  if (pathname === to) return true
  return pathname.startsWith(`${to}/`)
}

/**
 * Dark-theme collapsible application sidebar.
 *
 * Layout:
 *   - 64px logo area at the top
 *   - Scrollable primary navigation (flex-1)
 *   - 72px user section at the bottom
 *
 * Width transitions between 240px (expanded) and 64px (collapsed)
 * over 200ms ease-out. Active items render with a 3px left accent bar,
 * a subtle gradient background, and a primary-color glow.
 */
export function AppSidebar({ collapsed, onToggle, className }: AppSidebarProps) {
  const location = useLocation()
  const pathname = location.pathname

  const [internalCollapsed, setInternalCollapsed] = useState(false)
  const isCollapsed = collapsed ?? internalCollapsed

  const toggle = () => {
    if (onToggle) {
      onToggle()
    } else {
      setInternalCollapsed((prev) => !prev)
    }
  }

  return (
    <aside
      aria-label='Primary navigation'
      data-collapsed={isCollapsed}
      className={cn(
        'flex h-full flex-col border-r border-[var(--bg-border)]',
        'bg-[var(--bg-glass)] backdrop-blur-xl',
        'transition-[width] duration-200 ease-out',
        isCollapsed ? 'w-16' : 'w-60',
        className
      )}
      style={{
        width: isCollapsed
          ? 'var(--app-sidebar-collapsed-width)'
          : 'var(--app-sidebar-width)',
      }}
    >
      {/* Logo area — 64px tall */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-[var(--bg-border)]',
          isCollapsed ? 'justify-center px-0' : 'justify-start px-4'
        )}
      >
        <Link
          to='/dashboard'
          className='flex items-center gap-2 overflow-hidden'
          aria-label='Go to dashboard'
        >
          <span
            className='grid h-8 w-8 shrink-0 place-items-center rounded-md'
            style={{ backgroundImage: 'var(--gradient-primary)' }}
          >
            <span className='text-sm font-bold text-white'>N</span>
          </span>
          {!isCollapsed && (
            <span className='truncate text-sm font-semibold text-[var(--text-primary)]'>
              new-api
            </span>
          )}
        </Link>
      </div>

      {/* Main navigation — scrollable, fills remaining space */}
      <nav className='flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden p-2'>
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(pathname, item.to)
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              title={isCollapsed ? item.title : undefined}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group relative flex items-center rounded-md py-3 px-4',
                'transition-colors duration-200 ease-out',
                isCollapsed && 'justify-center px-0',
                active
                  ? cn(
                      'border-l-[3px] border-l-[var(--accent-primary)]',
                      'text-[var(--text-primary)]',
                      'bg-[linear-gradient(90deg,rgba(59,130,246,0.15)_0%,rgba(20,20,20,0)_100%)]'
                    )
                  : cn(
                      'border-l-[3px] border-l-transparent',
                      'text-[var(--text-secondary)]',
                      'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    )
              )}
              style={
                active
                  ? { boxShadow: 'var(--shadow-glow-primary)' }
                  : undefined
              }
            >
              <Icon
                className='h-6 w-6 shrink-0'
                aria-hidden='true'
              />
              {!isCollapsed && (
                <span className='ml-3 truncate text-sm font-medium'>
                  {item.title}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section — 72px tall */}
      <div
        className={cn(
          'flex h-[72px] shrink-0 items-center gap-2 border-t border-[var(--bg-border)]',
          isCollapsed ? 'justify-center px-0' : 'px-4'
        )}
      >
        <span
          className='grid h-8 w-8 shrink-0 place-items-center rounded-full'
          style={{ backgroundImage: 'var(--gradient-primary)' }}
        >
          <span className='text-xs font-semibold text-white'>U</span>
        </span>
        {!isCollapsed && (
          <span className='flex min-w-0 flex-1 flex-col leading-tight'>
            <span className='truncate text-sm font-medium text-[var(--text-primary)]'>
              User
            </span>
            <span className='truncate text-xs text-[var(--text-tertiary)]'>
              signed in
            </span>
          </span>
        )}
        <button
          type='button'
          onClick={toggle}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          className={cn(
            'grid h-8 w-8 shrink-0 place-items-center rounded-md',
            'text-[var(--text-secondary)] transition-colors duration-200 ease-out',
            'hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
            isCollapsed && 'mx-auto'
          )}
        >
          {isCollapsed ? (
            <ChevronsRight className='h-5 w-5' aria-hidden='true' />
          ) : (
            <ChevronsLeft className='h-5 w-5' aria-hidden='true' />
          )}
        </button>
      </div>
    </aside>
  )
}

export default AppSidebar