'use client'

import { MessageCircle, MapPin, BadgeCheck, Clock, Zap, ArrowUpCircle } from 'lucide-react'
import { BuyerRequestWithAgent } from '@/lib/supabase/types'
import { formatPKR } from '@/lib/utils/currency'
import { generateBuyerRequestWhatsAppLink } from '@/lib/utils/whatsapp'
import { timeAgo } from '@/lib/utils'

interface BuyerRequestCardProps {
  request: BuyerRequestWithAgent
}

const urgencyConfig = {
  High:   { class: 'badge-urgent', icon: Zap,           label: 'High Urgency' },
  Medium: { class: 'badge-medium', icon: ArrowUpCircle,  label: 'Medium' },
  Low:    { class: 'badge-low',    icon: Clock,           label: 'Low' },
}

export default function BuyerRequestCard({ request }: BuyerRequestCardProps) {
  const agent = request.profiles
  const phone = agent.phone_number ?? ''
  const urgency = urgencyConfig[request.urgency as keyof typeof urgencyConfig] ?? urgencyConfig.Medium
  const UrgencyIcon = urgency.icon

  const whatsappUrl = phone
    ? generateBuyerRequestWhatsAppLink({
        phone,
        location: request.location_preference,
        budget: request.budget_max,
      })
    : null

  return (
    <article className="card buyer-card fade-in-up" style={{ padding: '16px 16px 16px 20px' }}>
      {/* "Buyer Looking For" Banner */}
      <div style={{
        fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
        color: '#3b82f6', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6,
        textTransform: 'uppercase',
      }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%', background: '#3b82f6',
          animation: 'pulse-dot 1.5s ease-in-out infinite',
        }} />
        Buyer Requirement
      </div>

      {/* Headline */}
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 8, lineHeight: 1.3 }}>
        Looking for{' '}
        <span style={{ color: '#2563eb' }}>{request.size_preference} {request.property_type}</span>
        {' '}in{' '}
        <span style={{ color: '#2563eb' }}>{request.location_preference}</span>
      </div>

      {/* Budget */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: '#eff6ff', borderRadius: 8, padding: '6px 12px', marginBottom: 10,
      }}>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>Max Budget:</span>
        <span style={{ fontSize: 17, fontWeight: 800, color: '#1d4ed8' }}>
          {formatPKR(request.budget_max)}
        </span>
      </div>

      {/* Notes */}
      {request.notes && (
        <p style={{
          fontSize: 13, color: '#64748b', marginBottom: 12,
          lineHeight: 1.5, display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {request.notes}
        </p>
      )}

      {/* Agent + Meta row */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 12, flexWrap: 'wrap', gap: 8,
      }}>
        {/* Agent Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 700, fontSize: 12, flexShrink: 0,
          }}>
            {agent.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>
                {agent.full_name}
              </span>
              {agent.is_verified && (
                <BadgeCheck size={14} style={{ color: '#059669' }} aria-label="Verified" />
              )}
            </div>
            {agent.agency_name && (
              <div style={{ fontSize: 11, color: '#64748b' }}>{agent.agency_name}</div>
            )}
          </div>
        </div>

        {/* Urgency + Time */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span className={`badge ${urgency.class}`}>
            <UrgencyIcon size={10} />
            {urgency.label}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#94a3b8', fontSize: 11 }}>
            <Clock size={11} />
            {timeAgo(request.created_at)}
          </div>
        </div>
      </div>

      {/* WhatsApp CTA */}
      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp"
          style={{ width: '100%', justifyContent: 'center' }}
          id={`wa-buyer-${request.id}`}
          aria-label={`Contact ${agent.full_name} on WhatsApp about this buyer requirement`}
        >
          <WhatsAppIcon />
          I Have a Match — Contact on WhatsApp
        </a>
      ) : (
        <span style={{ fontSize: 12, color: '#94a3b8' }}>No phone listed</span>
      )}
    </article>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
    </svg>
  )
}
