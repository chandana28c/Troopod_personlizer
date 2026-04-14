import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Troopod — AI Landing Page Personalizer',
  description: 'Match your landing page to your ad creative using AI',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
