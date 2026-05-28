"use client"

import { useState } from "react"
import { CalendarDays, ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface DaySelectorProps {
  days: number[]
  activeDay: number
  onSelectDay: (day: number) => void
}

export function DaySelector({ days, activeDay, onSelectDay }: DaySelectorProps) {
  const [expanded, setExpanded] = useState(false)

  const visibleDays = days.slice(0, 3)
  const moreDays = days.slice(3)
  const activeInMore = moreDays.includes(activeDay)

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {/* First 3 days always visible */}
      {visibleDays.map((day) => (
        <DayPill
          key={day}
          day={day}
          isActive={day === activeDay}
          onClick={() => onSelectDay(day)}
        />
      ))}

      {/* More days dropdown */}
      {moreDays.length > 0 && (
        <div className="relative">
          <motion.button
            onClick={() => setExpanded((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeInMore && !expanded
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "bg-card border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30"
            }`}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {activeInMore && !expanded ? (
              <>
                <CalendarDays className="h-3.5 w-3.5" />
                Day {activeDay}
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                More Days
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                />
              </>
            )}
          </motion.button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 4, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute left-1/2 z-20 mt-1 -translate-x-1/2"
              >
                <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-2 shadow-lg shadow-primary/5 min-w-[120px]">
                  {moreDays.map((day) => (
                    <button
                      key={day}
                      onClick={() => {
                        onSelectDay(day)
                        setExpanded(false)
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 cursor-pointer ${
                        day === activeDay
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                      }`}
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                      Day {day}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function DayPill({
  day,
  isActive,
  onClick,
}: {
  day: number
  isActive: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
        isActive
          ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
          : "bg-card border border-border text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30"
      }`}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <CalendarDays className="h-3.5 w-3.5" />
      Day {day}
    </motion.button>
  )
}
