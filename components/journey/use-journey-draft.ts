"use client"

import { useEffect, useState } from "react"
import { z } from "zod"
import { blocks, defaultJourney, type BlockId } from "@/lib/journey"

const storageKey = "vodolavr:journey:v1"
const initialDraft = { journey: defaultJourney, positions: {}, startingAt: "1" }
const draftSchema = z.object({
  journey: z.object({
    nodes: z.array(z.object({
      id: z.string().regex(/^[\w-]+$/),
      block: z.custom<BlockId>((value) => typeof value === "string" && Object.hasOwn(blocks, value)),
    })),
    edges: z.array(z.object({ from: z.string(), to: z.string() })),
  }),
  positions: z.record(z.object({ x: z.number().finite(), y: z.number().finite().nonnegative() })),
  startingAt: z.string(),
})

export function useJourneyDraft() {
  const [draft, setDraft] = useState<z.infer<typeof draftSchema>>(initialDraft)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = draftSchema.safeParse(JSON.parse(sessionStorage.getItem(storageKey) ?? "null"))
      if (saved.success) setDraft(saved.data)
    } catch {
      // An unavailable or unreadable draft leaves the example journey in place.
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(draft))
    } catch {
      // The canvas still works when browser storage is unavailable.
    }
  }, [draft, ready])

  return [draft, setDraft] as const
}
