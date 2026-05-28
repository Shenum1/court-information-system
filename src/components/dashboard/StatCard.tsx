import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: number | string
  icon: LucideIcon
  color: 'blue' | 'amber' | 'green' | 'gray' | 'red' | 'gold'
}

const colorMap = {
  blue:  { bg: 'bg-white', icon: 'bg-black text-gold-400',    value: 'text-black', border: 'border-neutral-200' },
  amber: { bg: 'bg-white', icon: 'bg-black text-gold-400',    value: 'text-black', border: 'border-neutral-200' },
  green: { bg: 'bg-white', icon: 'bg-black text-gold-400',    value: 'text-black', border: 'border-neutral-200' },
  gray:  { bg: 'bg-white', icon: 'bg-neutral-100 text-neutral-500', value: 'text-neutral-600', border: 'border-neutral-200' },
  red:   { bg: 'bg-white', icon: 'bg-black text-gold-400',    value: 'text-black', border: 'border-neutral-200' },
  gold:  { bg: 'bg-black', icon: 'bg-gold-400 text-black',    value: 'text-white', border: 'border-neutral-800' },
}

export default function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
  const colors = colorMap[color]
  return (
    <div className={cn('rounded-xl border p-5 flex items-start gap-4 hover:shadow-md transition-all duration-200', colors.bg, colors.border)}>
      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', colors.icon)}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-neutral-500 text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
        <p className={cn('text-3xl font-bold', colors.value)}>{value}</p>
      </div>
    </div>
  )
}