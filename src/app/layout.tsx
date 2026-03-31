import { Inter } from "next/font/google"
import ClientNav from "@/components/ClientNav"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <ClientNav>
          {children}
        </ClientNav>
      </body>
    </html>
  )
}
