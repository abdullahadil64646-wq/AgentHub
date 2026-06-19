import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/context/AuthContext'

export const metadata: Metadata = {
  title: 'Karachi Agent Network — Real Estate Collaboration Platform',
  description:
    'Connect with real estate agents, brokers, and property dealers in Karachi. Share listings, post buyer requirements, and split commissions. Faster than WhatsApp groups.',
  keywords: 'Karachi real estate, property dealer network, agent collaboration, DHA listings, buyer requirements',
  openGraph: {
    title: 'Karachi Agent Network',
    description: 'Real estate agent collaboration platform for Karachi brokers',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#059669" />
      </head>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
