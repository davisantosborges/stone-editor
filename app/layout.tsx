import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Stone Editor - Countertop Designer",
  description: "Professional stone countertop design and layout tool",
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: "#1a1d24",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased overflow-hidden">{children}</body>
    </html>
  )
}
