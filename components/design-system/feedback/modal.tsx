import React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children?: React.ReactNode
  footer?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
}) => {
  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'flex max-h-[100dvh] w-full min-w-0 flex-col overflow-hidden rounded-t-lg border border-border bg-card shadow-lg animate-in fade-in duration-200 sm:max-h-[90vh] sm:rounded-lg',
            sizes[size],
            className
          )}
        >
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between border-b border-border p-4 sm:p-6">
            <div className="min-w-0 flex-1">
              {title && (
                <h2 className="break-words text-lg font-semibold text-foreground sm:text-xl">
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 break-words text-sm text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="ml-4 shrink-0 rounded-md p-1 transition-colors hover:bg-muted"
            >
              <X className="h-5 w-5 text-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-6">
              {footer}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
