"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import {
  LayoutDashboard, FolderKanban, Users, Settings, LogOut, ListTodo, Plus, Eye, EyeOff,
  CheckCircle2, Bell, User, MessageSquare, Menu, X,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface SidebarProject {
  id: string
  name: string
  color: string
}

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }> }

export function Sidebar({
  orgName,
  orgRole,
  projects,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null }
  orgName: string
  orgRole: string
  projects: SidebarProject[]
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the phone menu after moving to another page
  useEffect(() => setMenuOpen(false), [pathname])

  const isAdmin = orgRole === "admin"
  const isMemberView = searchParams.get("view") === "member"
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/")

  function toggleView() {
    const url = new URL(window.location.href)
    if (isMemberView) url.searchParams.delete("view")
    else url.searchParams.set("view", "member")
    window.location.href = url.toString()
  }

  async function signOut() {
    await createClient().auth.signOut()
    window.location.href = "/login"
  }

  const dashboard: Item = { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }
  const allProjects: Item = { href: "/projects", label: "All projects", icon: FolderKanban }
  const chat: Item = { href: "/chat", label: "Chat", icon: MessageSquare }
  const items: Item[] = [
    dashboard,
    allProjects,
    ...(!isAdmin || isMemberView ? [{ href: "/my-tasks", label: "My tasks", icon: ListTodo }] : []),
    ...(isAdmin && !isMemberView ? [{ href: "/submissions", label: "Submissions", icon: CheckCircle2 }] : []),
    { href: "/activity", label: "Activity", icon: Bell },
    chat,
    { href: "/team", label: "Team", icon: Users },
    { href: "/profile", label: "Profile", icon: User },
  ]
  const settings: Item = { href: "/settings", label: "Settings", icon: Settings }
  const viewLabel = isMemberView ? "Exit member view" : "View as member"

  const railItem = ({ href, label, icon: Icon }: Item) => (
    <Link key={href} href={href} aria-label={label} title={label} aria-current={isActive(href) ? "page" : undefined} className={`rail-item ${isActive(href) ? "rail-item-active" : ""}`}>
      <Icon className="h-[19px] w-[19px]" />
    </Link>
  )

  const dockLink = ({ href, label, icon: Icon }: Item) => (
    <Link href={href} aria-label={label} aria-current={isActive(href) ? "page" : undefined} className={`dock-button ${isActive(href) ? "dock-button-active" : ""}`}>
      <Icon className="h-[22px] w-[22px]" />
    </Link>
  )

  const mark = <span className="text-sm font-extrabold text-[#111]">FT</span>

  return (
    <>
      {/* Phone top bar */}
      <header className="mx-2.5 mt-2.5 flex min-h-16 shrink-0 items-center justify-between rounded-full border border-white/10 bg-[#101113] pl-3 pr-3 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#CAFF33]">{mark}</span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold text-white">FlowTrack</span>
            <span className="max-w-[180px] truncate text-xs text-white/50">{orgName}</span>
          </span>
        </Link>
        <Link href="/activity" aria-label="Activity" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-white/70">
          <Bell className="h-4 w-4" />
        </Link>
      </header>

      {/* Rail on tablet and computer */}
      <div className="hidden shrink-0 py-4 pl-4 md:block">
        <aside className="rail">
          <Link href="/dashboard" aria-label="FlowTrack dashboard" className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white">
            {mark}
          </Link>
          <nav aria-label="Main" className="flex w-full flex-col gap-1">{items.map(railItem)}</nav>
          <div className="mt-auto flex w-full flex-col gap-1 pt-4">
            {isAdmin && railItem({ href: "/projects/new", label: "New project", icon: Plus })}
            {isAdmin && (
              <button type="button" onClick={toggleView} aria-label={viewLabel} title={viewLabel} className="rail-item">
                {isMemberView ? <EyeOff className="h-[19px] w-[19px] text-[#CAFF33]" /> : <Eye className="h-[19px] w-[19px]" />}
              </button>
            )}
            {isAdmin && railItem(settings)}
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="rail-item">
              <LogOut className="h-[19px] w-[19px]" />
            </button>
          </div>
        </aside>
      </div>

      {/* Phone bottom bar */}
      <nav aria-label="Main" className="dock">
        {dockLink(dashboard)}
        {dockLink(allProjects)}
        {isAdmin && !isMemberView ? (
          <Link href="/projects/new" aria-label="New project" className="dock-button !bg-[#CAFF33] !text-black">
            <Plus className="h-6 w-6" />
          </Link>
        ) : (
          <Link href="/my-tasks" aria-label="My tasks" className="dock-button !bg-[#CAFF33] !text-black">
            <ListTodo className="h-6 w-6" />
          </Link>
        )}
        {dockLink(chat)}
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="More pages" aria-expanded={menuOpen} className="dock-button">
          <Menu className="h-[22px] w-[22px]" />
        </button>
      </nav>

      {/* Slide-up menu */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu" onKeyDown={(e) => e.key === "Escape" && setMenuOpen(false)}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/65" onClick={() => setMenuOpen(false)} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }} className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-[28px] bg-[#141518] px-4 pb-6 pt-2.5">
              <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/20" />
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-bold text-white">Menu</p>
                <button type="button" autoFocus onClick={() => setMenuOpen(false)} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[...items, ...(isAdmin ? [settings] : [])].map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-2xl text-center text-xs font-semibold ${isActive(href) ? "bg-[#CAFF33] text-black" : "bg-white/[0.06] text-white/80"}`}>
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                ))}
              </div>
              {projects.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-sm font-bold text-white">Recent projects</p>
                  {projects.slice(0, 4).map((p) => (
                    <Link key={p.id} href={`/projects/${p.id}${isMemberView ? "?view=member" : ""}`} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm text-white/80">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                      <span className="truncate">{p.name}</span>
                    </Link>
                  ))}
                </div>
              )}
              <div className="mt-4 flex gap-2.5">
                {isAdmin && (
                  <button type="button" onClick={toggleView} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white/[0.06] text-sm font-semibold text-white/80">
                    {isMemberView ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {viewLabel}
                  </button>
                )}
                <button type="button" onClick={signOut} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white/[0.04] text-sm font-semibold text-red-400">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
