"use client"

import { useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import type { User } from "@supabase/supabase-js"
import { Heart, Loader2 } from "lucide-react"

import { HeroSection } from "@/components/hero-section"
import { AyahCard } from "@/components/ayah-card"
import { DaySelector } from "@/components/day-selector"
import { supabase, type DisplayEntry, type EntryRow } from "@/lib/supabase"

export default function Home() {
  const [entries, setEntries] = useState<DisplayEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)

  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [activeMember, setActiveMember] = useState<string | null>(null)

  // Track auth state so the nav switches between Sign in / Upload + Sign out.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  // Fetch all entries once, ordered oldest-first so day numbering is stable.
  useEffect(() => {
    let cancelled = false
    async function fetchEntries() {
      const { data, error } = await supabase
        .from("entries")
        .select("*")
        .order("created_at", { ascending: true })

      if (cancelled) return
      if (error) {
        console.error("Failed to load entries:", error.message)
        setEntries([])
        setLoading(false)
        return
      }

      const withDay = assignDays((data ?? []) as EntryRow[])
      setEntries(withDay)
      const firstDay = withDay[0]?.day ?? null
      setActiveDay((current) => current ?? firstDay)
      setLoading(false)
    }
    fetchEntries()
    return () => {
      cancelled = true
    }
  }, [])

  const days = useMemo(() => {
    const set = new Set(entries.map((e) => e.day))
    return [...set].sort((a, b) => a - b)
  }, [entries])

  const contributors = useMemo(() => {
    const set = new Set(entries.map((e) => e.name))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [entries])

  // Same two-axis behavior as before: a member filter shows that member across
  // every day; otherwise show all members for the selected day.
  const displayEntries = useMemo<DisplayEntry[]>(() => {
    if (activeMember) {
      return entries
        .filter((e) => e.name === activeMember)
        .sort((a, b) => a.day - b.day)
    }
    if (activeDay == null) return []
    return entries
      .filter((e) => e.day === activeDay)
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [entries, activeDay, activeMember])

  const handleSelectMember = (name: string | null) => {
    setActiveMember(name)
  }

  const handleSelectDay = (day: number) => {
    setActiveMember(null)
    setActiveDay(day)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="min-h-screen">
      <HeroSection
        activeMember={activeMember}
        onSelectMember={handleSelectMember}
        contributors={contributors}
        user={user}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 md:py-16">
        <motion.div
          className="mb-8 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground text-balance">
            Ayah of the day
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            {activeMember
              ? `Viewing all reflections by ${activeMember}`
              : "Select a day to see what each member reflected on"}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : entries.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {!activeMember && days.length > 0 && activeDay != null && (
              <motion.div
                className="mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <DaySelector
                  days={days}
                  activeDay={activeDay}
                  onSelectDay={handleSelectDay}
                />
              </motion.div>
            )}

            <motion.div
              className="mb-6 flex items-center gap-4"
              key={activeMember || activeDay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="h-px flex-1 bg-border" />
              <h3 className="text-sm font-semibold text-primary whitespace-nowrap">
                {activeMember
                  ? `${activeMember} — ${displayEntries.length} ${
                      displayEntries.length === 1 ? "Day" : "Days"
                    }`
                  : `Day ${activeDay} — ${displayEntries.length} ${
                      displayEntries.length === 1 ? "Reflection" : "Reflections"
                    }`}
              </h3>
              <div className="h-px flex-1 bg-border" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMember || `day-${activeDay}`}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {displayEntries.map((entry, i) => (
                  <div key={entry.id}>
                    {activeMember && (
                      <motion.p
                        className="mb-2 text-xs font-medium text-muted-foreground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.07 }}
                      >
                        Day {entry.day}
                      </motion.p>
                    )}
                    <AyahCard entry={entry} index={i} />
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </main>

      <footer className="border-t border-border bg-card px-4 py-8">
        <div className="mx-auto max-w-3xl text-center">
          <p
            dir="rtl"
            lang="ar"
            className="mb-2 text-lg text-foreground"
            style={{ fontFamily: "'Amiri', serif" }}
          >
            خطوة للجنة
          </p>
          <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
            Made with <Heart className="h-3.5 w-3.5 text-accent fill-accent" /> by our team
          </p>
        </div>
      </footer>
    </div>
  )
}

// Assign 1-indexed day numbers based on the calendar date of created_at.
// Rows are assumed to arrive in ascending created_at order. Entries that share
// a date share a day number.
function assignDays(rows: EntryRow[]): DisplayEntry[] {
  const dateToDay = new Map<string, number>()
  let nextDay = 1
  return rows.map((row) => {
    const dateKey = row.created_at.slice(0, 10) // YYYY-MM-DD
    let day = dateToDay.get(dateKey)
    if (day === undefined) {
      day = nextDay++
      dateToDay.set(dateKey, day)
    }
    return { ...row, day }
  })
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center"
    >
      <p className="font-serif text-lg text-foreground">No reflections yet</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in and add the first one — entries appear here as the team contributes.
      </p>
    </motion.div>
  )
}
