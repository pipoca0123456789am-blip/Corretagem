import React from 'react'
import { cn } from '@/lib/utils'

export interface MetricCardProps {
  title: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  description?: string
  className?: string
  onClick?: () => void
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  icon,
  trend,
  description,
  className,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'min-w-0 overflow-hidden rounded-lg border border-border bg-card p-4 transition-all duration-200 sm:p-6',
        onClick && 'cursor-pointer hover:border-primary/50 hover:shadow-md',
        className
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="mb-2 break-words text-sm font-medium text-muted-foreground">
            {title}
          </p>
          <div className="flex min-w-0 flex-wrap items-baseline gap-1">
            <span className="break-words text-2xl font-bold text-foreground sm:text-3xl">
              {value}
            </span>
            {unit && (
              <span className="text-sm font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-2 break-words text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {icon && (
          <div className="ml-2 shrink-0 text-primary opacity-80">
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
          <span
            className={cn(
              'text-sm font-medium',
              trend.isPositive ? 'text-status-available' : 'text-destructive'
            )}
          >
            {trend.isPositive ? '+' : '-'}
            {Math.abs(trend.value)}%
          </span>
          <span className="text-xs text-muted-foreground">
            vs período anterior
          </span>
        </div>
      )}
    </div>
  )
}
