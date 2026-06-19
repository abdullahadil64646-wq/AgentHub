import { formatPKR } from './currency'

/**
 * Generates a pre-filled WhatsApp click-to-chat URL for a property listing.
 * Opens WhatsApp with a polite Urdu-English greeting and listing details.
 */
export function generateListingWhatsAppLink({
  phone,
  size,
  propertyType,
  location,
  price,
}: {
  phone: string
  size: string
  propertyType: string
  location: string
  price: number
}): string {
  const cleanPhone = phone.replace(/\D/g, '')
  const formattedPrice = formatPKR(price)
  const message = `AoA! I saw your listing for ${size} ${propertyType} in ${location} for Rs. ${formattedPrice} on the Agent Network. Is this still available?`
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

/**
 * Generates a pre-filled WhatsApp click-to-chat URL for a buyer requirement.
 * Opens WhatsApp with a commission-split collaboration message.
 */
export function generateBuyerRequestWhatsAppLink({
  phone,
  location,
  budget,
}: {
  phone: string
  location: string
  budget: number
}): string {
  const cleanPhone = phone.replace(/\D/g, '')
  const formattedBudget = formatPKR(budget)
  const message = `AoA! I have a property matching your buyer requirement for ${location} (Budget: ${formattedBudget}). Let's connect and split commission. Available?`
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}
