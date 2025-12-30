import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { SidebarProvider } from '@/context/SidebarContext'
import { AuthProvider } from '@/context/AuthContext'
import SidebarWrapper from '@/components/SidebarWrapper'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import MainContentWrapper from '@/components/MainContentWrapper'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Todo Manager',
  description: 'A professional todo application with task management features',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <SidebarProvider>
            <div className="flex min-h-screen">
              <SidebarWrapper />
              <MainContentWrapper>
                <Header />
                <main className="flex-1 pt-16">{children}</main>
                <Footer />
              </MainContentWrapper>
            </div>
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  )
}