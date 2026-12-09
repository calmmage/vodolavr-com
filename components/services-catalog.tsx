"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { journeyPath, services, servicesLink, type ServiceId } from "@/lib/services"

export function ServicesCatalog() {
  const selected = new Set(useSearchParams().get("services")?.split(","))
  return <ServiceCards highlighted={services.filter(({ id }) => selected.has(id)).map(({ id }) => id)} />
}

export function ServiceCards({ highlighted = [] }: { highlighted?: ServiceId[] }) {
  const matches = new Set(highlighted)
  const ordered = [
    ...services.filter(({ id }) => matches.has(id)),
    ...services.filter(({ id }) => !matches.has(id)),
  ]

  return (
    <div className="mb-16">
      <div className="mb-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
        {matches.size > 0 && (
          <>
            <p className="text-sm text-muted-foreground">Your journey matches {matches.size} of {services.length} services.</p>
            <Link href={servicesLink([])} scroll={false} className="text-sm underline underline-offset-4">
              Clear highlights
            </Link>
          </>
        )}
        <Button asChild variant="outline">
          <Link href={journeyPath}>Build your journey <ArrowRight aria-hidden="true" /></Link>
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {ordered.map(({ id, title, description }) => (
          <Card
            key={id}
            id={id}
            data-recommended={matches.has(id) || undefined}
            className={cn("scroll-mt-20", matches.has(id) && "border-cyan-400/70 bg-cyan-950")}
          >
            <CardContent className="p-6">
              {matches.has(id) && (
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-cyan-200">
                  <Check className="size-4" aria-hidden="true" /> Matches your journey
                </p>
              )}
              <h3 className="mb-3 text-xl font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
