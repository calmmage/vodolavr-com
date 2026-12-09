"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { JourneyCanvas } from "@/components/journey/journey-canvas"
import { JourneyPalette } from "@/components/journey/journey-palette"
import { JourneyResult, type JourneyResultData } from "@/components/journey/journey-result"
import { useJourneyDraft } from "@/components/journey/use-journey-draft"
import { blocks, getNodeLabels, recommendServices, type BlockId } from "@/lib/journey"
import { servicesLink } from "@/lib/services"

export default function JourneyCanvasPage() {
  const [{ journey, positions, startingAt }, setDraft] = useJourneyDraft()
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [addedId, setAddedId] = useState<string | null>(null)
  const [result, setResult] = useState<JourneyResultData | null>(null)
  const runButton = useRef<HTMLButtonElement>(null)
  const triggers = journey.nodes.filter(({ block }) => blocks[block].type === "trigger")
  const selectedTrigger = triggers.find(({ id }) => id === startingAt) ?? triggers[0]
  const labels = getNodeLabels(journey.nodes)
  const sourceLabel = connectingFrom ? labels.get(connectingFrom) : undefined

  function addBlock(block: BlockId) {
    const id = crypto.getRandomValues(new Uint32Array(4)).join("-")
    setDraft((draft) => ({
      ...draft,
      journey: { ...draft.journey, nodes: [...draft.journey.nodes, { id, block }] },
      startingAt: blocks[block].type === "trigger" ? id : draft.startingAt,
    }))
    setAddedId(id)
  }

  function removeNode(id: string) {
    setDraft((draft) => {
      const positions = { ...draft.positions }
      delete positions[id]
      return {
        ...draft,
        positions,
        journey: {
          nodes: draft.journey.nodes.filter((node) => node.id !== id),
          edges: draft.journey.edges.filter(({ from, to }) => from !== id && to !== id),
        },
      }
    })
    if (connectingFrom === id) setConnectingFrom(null)
  }

  function connectNode(id: string) {
    setConnectingFrom(connectingFrom === null ? id : null)
    if (!connectingFrom || connectingFrom === id) return
    const from = connectingFrom
    setDraft((draft) => {
      const { edges } = draft.journey
      const alreadyConnected = edges.some((edge) => edge.from === from && edge.to === id)
      if (alreadyConnected) return draft
      return { ...draft, journey: { ...draft.journey, edges: [...edges, { from, to: id }] } }
    })
  }

  function runJourney() {
    if (!selectedTrigger) return
    setResult({
      label: labels.get(selectedTrigger.id) ?? blocks[selectedTrigger.block].label,
      matches: recommendServices(journey, selectedTrigger.id),
    })
  }

  return (
    <main className="mx-auto min-h-svh max-w-[1500px] space-y-4 px-4 py-4 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <Link href={servicesLink([])} className="inline-flex min-h-9 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" aria-hidden="true" /> Our Services
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">User Journey Builder</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button ref={runButton} onClick={runJourney} disabled={!selectedTrigger}>
            <Play aria-hidden="true" /> Run Workflow
          </Button>
          <Button
            variant="outline"
            disabled={journey.nodes.length === 0}
            onClick={() => {
              setDraft({ journey: { nodes: [], edges: [] }, positions: {}, startingAt: "" })
              setConnectingFrom(null)
              setAddedId(null)
            }}
          >
            Clear Canvas
          </Button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
        <JourneyPalette onAdd={addBlock} />
        <section className="min-w-0 space-y-3" aria-label="Build your journey">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground" role="status">
              {sourceLabel
                ? `Choose a destination for ${sourceLabel}.`
                : "Drag blocks to move them. Select two connecting dots to draw an arrow."}
            </p>
            {triggers.length > 1 && (
              <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                Run from
                <select
                  className="min-h-10 w-full max-w-xs rounded-md border border-border bg-card px-2 sm:w-auto"
                  value={selectedTrigger?.id}
                  onChange={(event) => {
                    const startingAt = event.currentTarget.value
                    setDraft((draft) => ({ ...draft, startingAt }))
                  }}
                >
                  {triggers.map(({ id }) => <option key={id} value={id}>{labels.get(id)}</option>)}
                </select>
              </label>
            )}
          </div>
          <JourneyCanvas
            journey={journey}
            labels={labels}
            positions={positions}
            connectingFrom={connectingFrom}
            addedId={addedId}
            onConnect={connectNode}
            onRemove={removeNode}
            onMove={(id, position) => setDraft((draft) => ({ ...draft, positions: { ...draft.positions, [id]: position } }))}
          />
        </section>
      </div>
      <JourneyResult result={result} onClose={() => setResult(null)} returnFocus={() => runButton.current?.focus()} />
    </main>
  )
}
