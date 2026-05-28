"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { supabase } from "@/lib/supabase"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || "/upload"

  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // If we're already signed in, skip the form.
  useEffect(() => {
    let cancelled = false
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      if (data.session) {
        router.replace(redirectTo)
      } else {
        setCheckingSession(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [router, redirectTo])

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${redirectTo}`,
      },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    }
    // On success the browser is redirected to Google, so we never reach here.
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center">
            <div
              dir="rtl"
              lang="ar"
              className="mb-1 text-2xl text-primary"
              style={{ fontFamily: "'Amiri', serif" }}
            >
              خطوة للجنة
            </div>
            <CardTitle className="font-serif text-2xl">Sign in</CardTitle>
            <CardDescription>
              Use your team Google account to add reflections.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            <Button
              size="lg"
              variant="outline"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            {error && (
              <p className="text-center text-sm text-destructive">{error}</p>
            )}
          </CardContent>

          <CardFooter className="flex-col gap-2 text-center text-xs text-muted-foreground">
            <p>Only invited team members can upload reflections.</p>
            <Link href="/" className="underline underline-offset-2 hover:text-primary">
              Back to the archive
            </Link>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4.1-5.5 4.1-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.2 12 2.2 6.5 2.2 2 6.7 2 12.1s4.5 9.9 10 9.9c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.3-.2-2H12z"
      />
    </svg>
  )
}
