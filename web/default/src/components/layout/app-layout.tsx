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
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AppSidebar } from './components/app-sidebar'
import { AppHeader } from './app-header'
import { cn } from '@/lib/utils'

/**
 * Props for the dark-theme AppLayout.
 */
export interface AppLayoutProps {
  /** Page content rendered inside the centered main content area. */
  children: ReactNode
  /** Optional extra class on the outermost layout element. */
  className?: string
}

/**
 * Desktop breakpoint (in px). At widths >= 1024px the sidebar is always
 * visible; below this width it becomes an overlay drawer.
 */
const SIDEBAR_DESKTOP_BREAKPOINT = 1024

/**
 * Dark-theme application layout container.
 *
 * Combines a fixed left sidebar, a sticky header, and a centered, padded,
 * scrollable main content area.
 *
 * Layout:
 *   - Desktop (>=1024px): sidebar is always visible; main panel fills the
 *     remaining width.
 *   - Mobile (<1024px): sidebar is hidden by default and slides in as an
 *     overlay when toggled from the header's hamburger button. A scrim
 *     behind the drawer closes it on click.
 *
 * State:
 *   - `collapsed`: desktop collapse/expand of the sidebar (width toggle).
 *   - `mobileOpen`: mobile drawer visibility (separate from `collapsed` so
 *     the two breakpoints do not clobber each other when resizing).
 */
export function AppLayout({ children, className }: AppLayoutProps) {
  // Desktop collapse state (width transitions between 240px and 64px).
  const [collapsed, setCollapsed] = useState(false)
  // Mobile drawer visibility (sidebar shown as an overlay).
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleSidebar = useCallback(() => {
    setCollapsed((prev) => !prev)
  }, [])

  const toggleMobileSidebar = useCallback(() => {
    setMobileOpen((prev) => !prev)
  }, [])

  const closeMobileSidebar = useCallback(() => {
    setMobileOpen(false)
  }, [])

  // Close the mobile drawer automatically when crossing up past the
  // desktop breakpoint, so resizing wide never leaves a stale overlay.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= SIDEBAR_DESKTOP_BREAKPOINT) {
        setMobileOpen(false)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  return (
    <div
      className={cn('flex h-screen w-full overflow-hidden bg-[var(--bg-base)]', className)}
    >
      {/* Desktop sidebar — always visible at >=1024px. */}
      <div className='hidden lg:block'>
        <AppSidebar collapsed={collapsed} onToggle={toggleSidebar} />
      </div>

      {/* Mobile sidebar — overlay drawer shown when `mobileOpen` is true. */}
      {mobileOpen && (
        <div className='fixed inset-0 z-50 lg:hidden'>
          {/* Clickable scrim that closes the drawer. */}
          <div
            aria-hidden='true'
            onClick={closeMobileSidebar}
            className='absolute inset-0 bg-black/60 backdrop-blur-sm'
          />
          <div className='absolute left-0 top-0 h-full'>
            <AppSidebar onToggle={toggleMobileSidebar} />
          </div>
        </div>
      )}

      {/* Right panel: sticky header above scrollable main content. */}
      <div className='flex min-w-0 flex-1 flex-col'>
        <AppHeader onToggleSidebar={toggleMobileSidebar} />
        <main
          className={cn(
            'flex-1 overflow-y-auto',
            'min-h-[calc(100vh-var(--app-header-height))]'
          )}
        >
          <div className='mx-auto w-full max-w-[1400px] p-8'>{children}</div>
        </main>
      </div>
    </div>
  )
}

export default AppLayout