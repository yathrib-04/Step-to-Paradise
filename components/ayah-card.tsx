"use client"

import { User } from "lucide-react"
import { motion } from "framer-motion"
import type { DisplayEntry } from "@/lib/supabase"

export function AyahCard({ entry, index }: { entry: DisplayEntry; index: number }) {
  return (
    <motion.article
      className="group rounded-xl border border-border bg-card p-5 md:p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: "easeOut" }}
      layout
    >
      <div className="mb-4 flex items-center gap-2.5">
        <motion.span
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary"
          whileHover={{ rotate: 10 }}
        >
          <User className="h-4 w-4" />
        </motion.span>
        <span className="text-base font-semibold text-foreground">{entry.name}</span>
      </div>

      <div
        dir="rtl"
        lang="ar"
        className="mb-3 rounded-lg bg-primary/5 p-4 text-center leading-[2.2] text-lg md:text-xl text-foreground"
        style={{ fontFamily: "'Amiri', serif" }}
      >
        {entry.ayah}
      </div>

      <div className="flex items-center gap-3 mb-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-accent text-xs">&#10022;</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <blockquote className="mb-3 border-l-2 border-accent pl-3 italic text-xs md:text-sm text-muted-foreground leading-relaxed">
        {`"${entry.translation}"`}
      </blockquote>

      <div>
        <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
          Insight
        </h3>
        <p className="text-xs md:text-sm text-foreground/80 leading-relaxed">{entry.main_idea}</p>
      </div>
    </motion.article>
  )
}
