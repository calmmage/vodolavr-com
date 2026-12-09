"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { journeyPath, services, servicesLink, type ServiceId } from "@/lib/services"

export function ServicesCatalog() {
  const selected = new Set(useSearchParams().get("services")?.split(","))
  return <ServiceCards highlighted={services.filter(({ id }) => selected.has(id)).map(({ id }) => id)} />
}

export function ServiceCards({ highlighted = [] }: { highlighted?: ServiceId[] }) {
  const matches = new Set(highlighted)
  const recommended = services.filter(({ id }) => matches.has(id))
  const others = services.filter(({ id }) => !matches.has(id))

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
      {recommended.length > 0 && (
        <div className="grid gap-3 md:grid-cols-3">
          {recommended.map(({ id, title, description }) => (
            <details
              key={id}
              id={id}
              data-recommended
              className="scroll-mt-20 rounded-xl border border-cyan-400/70 bg-cyan-950 px-4 py-3"
            >
              <summary className="cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-200">
                <h3 className="inline text-base font-semibold">{title}</h3>
                <span className="mt-1 flex items-center gap-1 text-xs text-cyan-200">
                  <Check className="size-3.5" aria-hidden="true" /> Matches your journey
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed">{description}</p>
            </details>
          ))}
        </div>
      )}
      {recommended.length > 0 && others.length > 0 && (
        <details key={recommended.map(({ id }) => id).join(",")} className="mt-4">
          <summary className="w-fit cursor-pointer py-2 text-sm underline underline-offset-4">
            Other services ({others.length})
          </summary>
          <CatalogGrid entries={others} />
        </details>
      )}
      {recommended.length === 0 && <CatalogGrid entries={services} />}
    </div>
  )
}

function CatalogGrid({ entries }: { entries: readonly (typeof services)[number][] }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {entries.map(({ id, title, description }) => (
        <Card key={id} id={id} className="scroll-mt-20">
          <CardContent className="p-6">
            <h3 className="mb-3 text-xl font-semibold">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
