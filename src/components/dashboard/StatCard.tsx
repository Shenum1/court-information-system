import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  color: 'blue' | 'amber' | 'green' | 'gray' | 'red' | 'navy'
  trend?: string
}

const colorMap = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-100 text-blue-600',
    value: 'text-blue-700',
    border: 'border-blue-100',
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-100 text-amber-600',
    value: 'text-amber-700',
    border: 'border-amber-100',
  },
  green: {
    bg: 'bg-green-50',
    icon: 'bg-green-100 text-green-600',
    value: 'text-green-700',
    border: 'border-green-100',
  },
  gray: {
    bg: 'bg-slate-50',
    icon: 'bg-slate-100 text-slate-500',
    value: 'text-slate-600',
    border: 'border-slate-100',
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-100 text-red-600',
    value: 'text-red-700',
    border: 'border-red-100',
  },
  navy: {
    bg: 'bg-navy-50',
    icon: 'bg-navy-100 text-navy-700',
    value: 'text-navy-800',
    border: 'border-navy-100',
  },
}

export default function StatCard({ label, value, icon: Icon, color, trend }: StatCardProps) {
  const colors = colorMap[color]

  return (
    <div className={cn(
      'rounded-xl border p-5 flex items-start gap-4 transition-all duration-200 hover:shadow-md',
      colors.bg, colors.border
    )}>
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', colors.icon)}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-slate-500 text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
        <p className={cn('text-3xl font-semibold', colors.value)}>{value}</p>
        {trend && <p className="text-xs text-slate-400 mt-1">{trend}</p>}
      </div>
    </div>
  )
}
