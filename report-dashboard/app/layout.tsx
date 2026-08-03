import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'
import Link from 'next/link'
import { LayoutDashboard, Upload, History, BarChart2 } from 'lucide-react'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'UCOM Report Dashboard',
  description: 'ระบบสรุปรายงาน UCOM จากไฟล์ Excel',
}

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/upload',    label: 'อัปโหลด',   icon: Upload },
  { href: '/history',  label: 'ประวัติ',    icon: History },
]

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 dark:bg-gray-950 min-h-screen`}>
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="hidden md:flex flex-col w-60 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-sm fixed inset-y-0 z-30">
            {/* Logo */}
            <div className="h-16 flex items-center px-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-600 rounded-xl">
                  <BarChart2 className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">UCOM Report</p>
                  <p className="text-xs text-gray-400">Dashboard</p>
                </div>
              </div>
            </div>
            {/* Nav */}
            <nav className="flex-1 px-3 py-5 space-y-1">
              {navLinks.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-700 dark:hover:text-blue-300 transition-all group"
                >
                  <Icon className="h-4 w-4 group-hover:scale-110 transition-transform" />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-400">© 2026 UCOM Report</p>
            </div>
          </aside>

          {/* Mobile nav */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="flex-1 flex flex-col items-center gap-1 py-3 text-gray-500 hover:text-blue-600 transition-colors">
                <Icon className="h-5 w-5" />
                <span className="text-xs">{label}</span>
              </Link>
            ))}
          </div>

          {/* Main content */}
          <main className="flex-1 md:ml-60 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 md:pb-6">
              {children}
            </div>
          </main>
        </div>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
