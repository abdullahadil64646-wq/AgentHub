'use client'

import { MessageCircle, MapPin, Maximize2, BadgeCheck, Clock, Tag } from 'lucide-react'
import { ListingWithAgent } from '@/lib/supabase/types'
import { formatPKR } from '@/lib/utils/currency'
import { generateListingWhatsAppLink } from '@/lib/utils/whatsapp'
import { timeAgo } from '@/lib/utils'

interface ListingCardProps {
  listing: ListingWithAgent
}

export default function ListingCard({ listing }: ListingCardProps) {
  const agent = listing.profiles
  const phone = agent.phone_number ?? ''

  const whatsappUrl = phone
    ? generateListingWhatsAppLink({
        phone,
        size: listing.size,
        propertyType: listing.property_type,
        location: listing.location,
        price: listing.price,
      })
    : null

  return (
    <article className="card listing-card fade-in-up" style={{ padding: '16px 16px 16px 20px' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
        {/* Agent Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Avatar */}
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: 700, fontSize: 15, flexShrink: 0,
          }}>
            {agent.full_name?.charAt(0)?.toUpperCase() ?? 'A'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>
                {agent.full_name}
              </span>
              {agent.is_verified && (
                <BadgeCheck
                  size={16}
                  className="verified-glow"
                  style={{ color: '#059669', flexShrink: 0 }}
                  aria-label="Verified agent"
                />
              )}
            </div>
            {agent.agency_name && (
              <div style={{ fontSize: 12, color: '#64748b' }}>{agent.agency_name}</div>
            )}
          </div>
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`badge ${listing.purpose === 'Sale' ? 'badge-sale' : 'badge-rent'}`}>
            <Tag size={10} />
            {listing.purpose}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#94a3b8', fontSize: 11 }}>
            <Clock size={11} />
            {timeAgo(listing.created_at)}
          </div>
        </div>
      </div>

      {/* Property Type Chip */}
      <div style={{ marginBottom: 8 }}>
        <span style={{
          display: 'inline-block', fontSize: 12, fontWeight: 600,
          color: '#047857', background: '#d1fae5', padding: '2px 10px',
          borderRadius: 999, letterSpacing: '0.01em',
        }}>
          {listing.property_type}
        </span>
      </div>

      {/* Location & Size */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#475569', fontSize: 13 }}>
          <MapPin size={13} style={{ color: '#10b981', flexShrink: 0 }} />
          {listing.location}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#475569', fontSize: 13 }}>
          <Maximize2 size={13} style={{ color: '#10b981', flexShrink: 0 }} />
          {listing.size}
        </div>
      </div>

      {/* Description */}
      {listing.description && (
        <p style={{
          fontSize: 13, color: '#64748b', marginBottom: 12,
          lineHeight: 1.5, display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {listing.description}
        </p>
      )}

      {/* Images preview */}
      {listing.images && listing.images.length > 0 && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 12, overflow: 'hidden' }}>
          {listing.images.slice(0, 3).map((url, i) => (
            <div
              key={i}
              style={{
                width: 72, height: 56, borderRadius: 8, overflow: 'hidden',
                flexShrink: 0, background: '#f1f5f9',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Property image ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                loading="lazy"
              />
            </div>
          ))}
          {listing.images.length > 3 && (
            <div style={{
              width: 72, height: 56, borderRadius: 8, background: '#f1f5f9',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 600, color: '#64748b', flexShrink: 0,
            }}>
              +{listing.images.length - 3}
            </div>
          )}
        </div>
      )}

      {/* Footer: Price + WhatsApp */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 500, letterSpacing: '0.02em' }}>
            PRICE
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#059669', lineHeight: 1.1 }}>
            {formatPKR(listing.price)}
          </div>
        </div>

        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
            id={`wa-listing-${listing.id}`}
            aria-label={`Contact ${agent.full_name} on WhatsApp about this listing`}
          >
            <WhatsAppIcon />
            Contact on WhatsApp
          </a>
        ) : (
          <span style={{ fontSize: 12, color: '#94a3b8' }}>No phone listed</span>
        )}
      </div>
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
