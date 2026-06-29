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
import { type ComponentPropsWithoutRef, forwardRef } from 'react'
import { clsx } from 'clsx'
import type { VariantProps } from 'class-variance-authority'

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'default' | 'outline' | 'destructive' | 'link'
  size?: 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm' | 'icon-xs' | 'default'
  render?: React.ReactElement
  nativeButton?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, children, render, nativeButton, ...props }, ref) => {
    const baseClasses =
      'inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-deepest'

    const variantClasses = {
      primary:
        'bg-accent-primary text-white hover:bg-accent-primary-hover active:bg-accent-primary-active hover:-translate-y-0.5 active:translate-y-0',
      default:
        'bg-accent-primary text-white hover:bg-accent-primary-hover active:bg-accent-primary-active hover:-translate-y-0.5 active:translate-y-0',
      secondary:
        'bg-bg-elevated text-text-primary border border-bg-border hover:bg-bg-surface hover:border-accent-primary',
      outline:
        'bg-transparent text-text-primary border border-bg-border hover:bg-bg-elevated hover:border-accent-primary',
      ghost:
        'bg-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
      danger:
        'bg-accent-danger text-white hover:bg-red-600 hover:shadow-glow-danger',
      destructive:
        'bg-accent-danger text-white hover:bg-red-600 hover:shadow-glow-danger',
      link:
        'bg-transparent text-accent-primary underline-offset-4 hover:underline',
    }

    const sizeClasses = {
      sm: 'h-8 px-3 text-sm rounded-md',
      md: 'h-10 px-4 text-base rounded-md',
      lg: 'h-12 px-6 text-lg rounded-lg',
      default: 'h-10 px-4 text-base rounded-md',
      icon: 'h-10 w-10 rounded-md',
      'icon-sm': 'h-8 w-8 rounded-md',
      'icon-xs': 'h-6 w-6 rounded-sm',
    }

    // If render prop is provided, ignore nativeButton and just use render
    if (render) {
      return render
    }

    return (
      <button
        ref={ref}
        className={clsx(
          baseClasses,
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

// Export buttonVariants for compatibility
export const buttonVariants = (props?: { variant?: ButtonProps['variant']; size?: ButtonProps['size'] }) => {
  const variant = props?.variant || 'primary'
  const size = props?.size || 'md'

  const baseClasses =
    'inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-deepest'

  const variantClasses = {
    primary:
      'bg-accent-primary text-white hover:bg-accent-primary-hover active:bg-accent-primary-active hover:-translate-y-0.5 active:translate-y-0',
    default:
      'bg-accent-primary text-white hover:bg-accent-primary-hover active:bg-accent-primary-active hover:-translate-y-0.5 active:translate-y-0',
    secondary:
      'bg-bg-elevated text-text-primary border border-bg-border hover:bg-bg-surface hover:border-accent-primary',
    outline:
      'bg-transparent text-text-primary border border-bg-border hover:bg-bg-elevated hover:border-accent-primary',
    ghost:
      'bg-transparent text-text-secondary hover:bg-bg-elevated hover:text-text-primary',
    danger:
      'bg-accent-danger text-white hover:bg-red-600 hover:shadow-glow-danger',
    destructive:
      'bg-accent-danger text-white hover:bg-red-600 hover:shadow-glow-danger',
    link:
      'bg-transparent text-accent-primary underline-offset-4 hover:underline',
  }

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm rounded-md',
    md: 'h-10 px-4 text-base rounded-md',
    lg: 'h-12 px-6 text-lg rounded-lg',
    default: 'h-10 px-4 text-base rounded-md',
    icon: 'h-10 w-10 rounded-md',
    'icon-sm': 'h-8 w-8 rounded-md',
    'icon-xs': 'h-6 w-6 rounded-sm',
  }

  return clsx(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size]
  )
}
