import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Time elapsed formatter — WhatsApp style
 * Returns: "Just now", "5m ago", "2h ago", "3 days ago"
 */
export function timeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`
  if (diffHour < 24) return `${diffHour}h ago`
  if (diffDay === 1) return 'Yesterday'
  if (diffDay < 7) return `${diffDay} days ago`
  return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })
}

// Karachi areas list for dropdowns
export const KARACHI_AREAS = [
  'DHA Phase 1',
  'DHA Phase 2',
  'DHA Phase 4',
  'DHA Phase 5',
  'DHA Phase 6',
  'DHA Phase 7',
  'DHA Phase 8',
  'Clifton',
  'Bath Island',
  'Bahria Town',
  'Gulshan-e-Iqbal',
  'PECHS',
  'Nazimabad',
  'North Nazimabad',
  'Gulistan-e-Johar',
  'Scheme 33',
  'Malir',
  'Korangi',
  'Landhi',
  'Orangi Town',
  'Liaquatabad',
  'Saddar',
  'Lyari',
  'Federal B Area',
  'New Karachi',
  'Surjani Town',
  'Shah Faisal Colony',
  'Bin Qasim',
  'Model Colony',
  'Safoora',
] as const

export const PROPERTY_TYPES = ['House', 'Plot', 'Apartment', 'Flat', 'Commercial', 'Office', 'Shop', 'Farm House'] as const
export const URGENCY_LEVELS = ['High', 'Medium', 'Low'] as const
export const PURPOSES = ['Sale', 'Rent'] as const
