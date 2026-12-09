"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { servicesLink, type services } from "@/lib/services"

export interface JourneyResultData {
  label: string
  matches: (typeof services)[number][]
}

interface ResultProps {
  result: JourneyResultData | null
  onClose: () => void
  returnFocus: () => void
}

export function JourneyResult({ result, onClose, returnFocus }: ResultProps) {
  const ids = result?.matches.map(({ id }) => id) ?? []
  return (
    <Dialog open={result !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent
        className="max-h-[calc(100svh-2rem)] overflow-y-auto"
        onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus() }}
      >
        <DialogHeader className="text-left">
          <DialogTitle>{ids.length ? "Services for your journey" : "No services matched yet"}</DialogTitle>
          <DialogDescription>
            {ids.length ? result?.label : "Connect your starting point to an action or outcome to see relevant services."}
          </DialogDescription>
        </DialogHeader>
        {result && ids.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {result.matches.map(({ id, title }) => (
              <li key={id}>
                <Link href={servicesLink(ids, id)} className="flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-sm font-medium hover:bg-accent">
                  {title}
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Edit journey</Button>
          <Button asChild>
            <Link href={servicesLink(ids)}>
              {ids.length ? "View highlighted services" : "Browse all services"}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
