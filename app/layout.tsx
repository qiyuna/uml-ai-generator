import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Darwio UML Demo",
  description: "Generate draw.io UML diagrams from text with DeepSeek.",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
