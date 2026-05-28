"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import type { User } from "@supabase/supabase-js"

interface HeroSectionProps {
  activeMember: string | null
  onSelectMember: (name: string | null) => void
  contributors: string[]
  user: User | null
  onSignOut: () => void | Promise<void>
}

export function HeroSection({
  activeMember,
  onSelectMember,
  contributors,
  user,
  onSignOut,
}: HeroSectionProps) {
  return (
    <header className="relative overflow-hidden bg-primary px-4 pb-14 pt-16 text-primary-foreground md:pb-18 md:pt-24">
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        animate={{ backgroundPosition: ["0% 0%", "100% 100%"] }}
        transition={{ duration: 60, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 20px)`,
          backgroundSize: "200% 200%",
        }}
      />

      <AuthNav user={user} onSignOut={onSignOut} />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div
          className="mb-5 text-accent text-2xl tracking-[0.5em]"
          aria-hidden="true"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          &#10022; &#10022; &#10022;
        </motion.div>

        <motion.h1
          dir="rtl"
          lang="ar"
          className="mb-3 text-5xl md:text-7xl font-bold leading-tight"
          style={{ fontFamily: "'Amiri', serif" }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          خطوة للجنة
        </motion.h1>

        <motion.p
          className="mb-1 font-serif text-xl md:text-2xl italic text-primary-foreground/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          A Step to Paradise
        </motion.p>
        <motion.p
          className="mb-8 text-sm md:text-base text-primary-foreground/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Daily Quranic Reflections
        </motion.p>

        <div className="mx-auto mb-8 flex w-48 items-center gap-3">
          <div className="h-px flex-1 bg-primary-foreground/20" />
          <span className="text-accent text-sm">&#9733;</span>
          <div className="h-px flex-1 bg-primary-foreground/20" />
        </div>

        {contributors.length > 0 ? (
          <>
            <p className="mb-4 text-xs uppercase tracking-widest text-primary-foreground/50">
              Click a name to see their reflections
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
              {contributors.map((name, i) => {
                const isActive = activeMember === name
                return (
                  <motion.button
                    key={name}
                    onClick={() => onSelectMember(isActive ? null : name)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm transition-all duration-200 ${
                      isActive
                        ? "border-accent bg-accent/20 text-accent-foreground shadow-md shadow-accent/20"
                        : "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 + i * 0.06 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    {name}
                  </motion.button>
                )
              })}
            </div>
          </>
        ) : (
          <p className="text-xs uppercase tracking-widest text-primary-foreground/40">
            Reflections will appear here as the team contributes
          </p>
        )}

        {activeMember && (
          <motion.p
            className="mt-4 text-sm text-accent"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {"Showing all reflections by"} {activeMember} &mdash;{" "}
            <button
              onClick={() => onSelectMember(null)}
              className="underline underline-offset-2 hover:text-primary-foreground cursor-pointer"
            >
              show all
            </button>
          </motion.p>
        )}
      </div>
    </header>
  )
}

function AuthNav({
  user,
  onSignOut,
}: {
  user: User | null
  onSignOut: () => void | Promise<void>
}) {
  return (
    <nav className="absolute right-4 top-4 z-10 flex items-center gap-3 text-xs text-primary-foreground/80 md:right-6 md:top-6 md:text-sm">
      {user ? (
        <>
          <Link
            href="/upload"
            className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 backdrop-blur-sm transition-colors hover:bg-primary-foreground/20"
          >
            + Reflection
          </Link>
          <button
            onClick={onSignOut}
            className="underline-offset-2 hover:text-primary-foreground hover:underline"
          >
            Sign out
          </button>
        </>
      ) : (
        <Link
          href="/login"
          className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 backdrop-blur-sm transition-colors hover:bg-primary-foreground/20"
        >
          Sign in
        </Link>
      )}
    </nav>
  )
}
