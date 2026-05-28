"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import type { User } from "@supabase/supabase-js"
import { ArrowLeft, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { deriveContributorName, supabase } from "@/lib/supabase"

// Arabic Unicode blocks: main + supplement + extended + presentation forms.
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/
const LATIN_LETTERS = /[A-Za-z]/

const LIMITS = {
  ayah: { min: 3, max: 2000 },
  translation: { min: 5, max: 2000 },
  mainIdea: { min: 10, max: 2000 },
} as const

function validateAyah(s: string): string | null {
  const t = s.trim()
  if (!t) return "Required"
  if (t.length < LIMITS.ayah.min) return "Too short — paste the full ayah"
  if (t.length > LIMITS.ayah.max) return `Too long (${t.length}/${LIMITS.ayah.max})`
  if (!ARABIC.test(t)) return "Must be written in Arabic"
  if (LATIN_LETTERS.test(t)) return "Arabic only — remove the Latin letters"
  return null
}

function validateTranslation(s: string): string | null {
  const t = s.trim()
  if (!t) return "Required"
  if (t.length < LIMITS.translation.min) return "Too short"
  if (t.length > LIMITS.translation.max)
    return `Too long (${t.length}/${LIMITS.translation.max})`
  if (ARABIC.test(t)) return "Use the English translation here, not Arabic"
  return null
}

function validateMainIdea(s: string): string | null {
  const t = s.trim()
  if (!t) return "Required"
  if (t.length < LIMITS.mainIdea.min) return "Add at least a sentence or two"
  if (t.length > LIMITS.mainIdea.max)
    return `Too long (${t.length}/${LIMITS.mainIdea.max})`
  if (ARABIC.test(t)) return "Write the main idea in English"
  return null
}

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved" }
  | { kind: "error"; message: string }

type Touched = { ayah: boolean; translation: boolean; mainIdea: boolean }

export default function UploadPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  const [ayah, setAyah] = useState("")
  const [translation, setTranslation] = useState("")
  const [mainIdea, setMainIdea] = useState("")
  const [touched, setTouched] = useState<Touched>({
    ayah: false,
    translation: false,
    mainIdea: false,
  })
  const [status, setStatus] = useState<Status>({ kind: "idle" })

  useEffect(() => {
    let cancelled = false
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      if (!data.session) {
        router.replace("/login?redirect=/upload")
        return
      }
      setUser(data.session.user)
      setChecking(false)
    })
    return () => {
      cancelled = true
    }
  }, [router])

  const errors = {
    ayah: validateAyah(ayah),
    translation: validateTranslation(translation),
    mainIdea: validateMainIdea(mainIdea),
  }
  const isValid = !errors.ayah && !errors.translation && !errors.mainIdea

  const handleSubmit = async () => {
    if (!user) return
    // Surface all errors on submit, even ones the user hasn't blurred yet.
    setTouched({ ayah: true, translation: true, mainIdea: true })
    if (!isValid) {
      setStatus({ kind: "error", message: "Fix the errors above before saving." })
      return
    }

    setStatus({ kind: "saving" })

    const { error } = await supabase.from("entries").insert({
      user_id: user.id,
      name: deriveContributorName(user),
      ayah: ayah.trim(),
      translation: translation.trim(),
      main_idea: mainIdea.trim(),
    })

    if (error) {
      setStatus({ kind: "error", message: error.message })
      return
    }

    setAyah("")
    setTranslation("")
    setMainIdea("")
    setTouched({ ayah: false, translation: false, mainIdea: false })
    setStatus({ kind: "saved" })
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  const submitting = status.kind === "saving"
  const contributor = user ? deriveContributorName(user) : ""

  const showAyahError = touched.ayah && errors.ayah
  const showTranslationError = touched.translation && errors.translation
  const showMainIdeaError = touched.mainIdea && errors.mainIdea

  return (
    <div className="min-h-screen bg-background px-4 py-10 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-2xl"
      >
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to archive
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-2xl">New reflection</CardTitle>
            <CardDescription>
              {contributor
                ? `Posting as ${contributor}`
                : "Your contribution will be attributed to your Google account."}
            </CardDescription>
          </CardHeader>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void handleSubmit()
            }}
            noValidate
          >
            <CardContent className="flex flex-col gap-5">
              <Field
                id="ayah"
                label="Ayah (Arabic)"
                value={ayah}
                onChange={setAyah}
                onBlur={() => setTouched((t) => ({ ...t, ayah: true }))}
                error={showAyahError ? errors.ayah : null}
                max={LIMITS.ayah.max}
                rows={3}
                placeholder="ٱدْعُونِىٓ أَسْتَجِبْ لَكُمْ"
                dir="rtl"
                lang="ar"
                className="text-lg leading-loose"
                fontFamily="'Amiri', serif"
              />

              <Field
                id="translation"
                label="Translation"
                value={translation}
                onChange={setTranslation}
                onBlur={() => setTouched((t) => ({ ...t, translation: true }))}
                error={showTranslationError ? errors.translation : null}
                max={LIMITS.translation.max}
                rows={2}
                placeholder="Call upon Me; I will respond to you."
              />

              <Field
                id="main-idea"
                label="Main idea"
                value={mainIdea}
                onChange={setMainIdea}
                onBlur={() => setTouched((t) => ({ ...t, mainIdea: true }))}
                error={showMainIdeaError ? errors.mainIdea : null}
                max={LIMITS.mainIdea.max}
                rows={5}
                placeholder="What stood out to you? What is the takeaway?"
              />

              {status.kind === "error" && (
                <p className="text-sm text-destructive">{status.message}</p>
              )}
              {status.kind === "saved" && (
                <p className="text-sm text-primary">
                  Saved. Your reflection is now in the archive.
                </p>
              )}
            </CardContent>

            <CardFooter className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAyah("")
                  setTranslation("")
                  setMainIdea("")
                  setTouched({ ayah: false, translation: false, mainIdea: false })
                  setStatus({ kind: "idle" })
                }}
                disabled={submitting}
              >
                Clear
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Saving…" : "Add reflection"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  )
}

function Field({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  max,
  rows,
  placeholder,
  dir,
  lang,
  className,
  fontFamily,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  onBlur: () => void
  error: string | null
  max: number
  rows: number
  placeholder?: string
  dir?: "rtl" | "ltr"
  lang?: string
  className?: string
  fontFamily?: string
}) {
  const length = value.trim().length
  const overLimit = length > max
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        dir={dir}
        lang={lang}
        rows={rows}
        maxLength={max + 100 /* allow paste over limit, surface via error */}
        aria-invalid={!!error || undefined}
        className={className}
        style={fontFamily ? { fontFamily } : undefined}
      />
      <div className="flex justify-between text-xs">
        <span className="text-destructive">{error ?? " "}</span>
        <span
          className={
            overLimit ? "text-destructive font-medium" : "text-muted-foreground"
          }
        >
          {length}/{max}
        </span>
      </div>
    </div>
  )
}
