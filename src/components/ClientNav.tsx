"use client"

import { useSession, SessionProvider } from "next-auth/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function NavContent({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  
  return (
    <>
      {/* 导航栏 */}
      <nav className="sticky top-0 z-50 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white font-bold">社</span>
                </div>
                <span className="font-bold text-lg">社团招新</span>
              </Link>
              
              <div className="hidden md:ml-10 md:flex md:space-x-8">
                <Link href="/" className="flex items-center gap-1 text-gray-700 hover:text-primary">
                  首页
                </Link>
                <Link href="/match" className="flex items-center gap-1 text-gray-700 hover:text-primary">
                  智能匹配
                </Link>
                <Link href="/clubs" className="flex items-center gap-1 text-gray-700 hover:text-primary">
                  社团列表
                </Link>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {session?.user ? (
                <div className="flex items-center gap-4">
                  <Link href="/profile" className="flex items-center gap-2">
                    <Avatar>
                      <AvatarFallback>
                        {session.user.name?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{session.user.name}</span>
                  </Link>
                  <form action="/api/auth/signout" method="post">
                    <button type="submit" className="text-sm text-gray-600 hover:text-gray-900">
                      退出
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm">登录</Button>
                  </Link>
                  <Link href="/login?tab=register">
                    <Button size="sm">注册</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      
      {/* 主内容 */}
      <main>{children}</main>
    </>
  )
}

export default function ClientNav({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <NavContent>{children}</NavContent>
    </SessionProvider>
  )
}