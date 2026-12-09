"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import { Circle, Grip, X } from "lucide-react"
import { blocks, type Journey } from "@/lib/journey"
import { cn } from "@/lib/utils"
import { blockColors } from "./journey-palette"

export interface Point {
  x: number
  y: number
}

export type Positions = Record<string, Point>

const cardWidth = 218
const cardHeight = 116
const inset = 16
const columnWidth = cardWidth + 40
const rowHeight = cardHeight + 38

function edgePath(from: Point, to: Point) {
  if (Math.abs(from.y - to.y) < cardHeight / 2) {
    const rightward = from.x <= to.x
    const startX = from.x + (rightward ? cardWidth : 0)
    const endX = to.x + (rightward ? 0 : cardWidth)
    const midX = (startX + endX) / 2
    return `M ${startX} ${from.y + cardHeight / 2} H ${midX} V ${to.y + cardHeight / 2} H ${endX}`
  }
  const downward = from.y < to.y
  const startY = from.y + (downward ? cardHeight : 0)
  const endY = to.y + (downward ? 0 : cardHeight)
  const midY = (startY + endY) / 2
  return `M ${from.x + cardWidth / 2} ${startY} V ${midY} H ${to.x + cardWidth / 2} V ${endY}`
}

interface CanvasProps {
  journey: Journey
  labels: ReadonlyMap<string, string>
  positions: Positions
  connectingFrom: string | null
  addedId: string | null
  onConnect: (id: string) => void
  onMove: (id: string, position: Point) => void
  onRemove: (id: string) => void
}

export function JourneyCanvas({ journey, labels, positions, connectingFrom, addedId, onConnect, onMove, onRemove }: CanvasProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; offset: Point } | null>(null)
  const [width, setWidth] = useState(cardWidth + 2 * inset)
  const columns = Math.max(1, Math.floor((width - inset) / columnWidth))
  const layout = new Map(journey.nodes.map(({ id }, index) => {
    const grid = { x: inset + (index % columns) * columnWidth, y: inset + Math.floor(index / columns) * rowHeight }
    const saved = positions[id] ?? grid
    return [id, { x: Math.max(inset, Math.min(saved.x, width - cardWidth - inset)), y: saved.y }]
  }))
  const height = Math.max(0, ...Array.from(layout.values(), ({ y }) => y + cardHeight + inset))

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!addedId) return
    const card = surface.current?.querySelector(`[data-node-id="${addedId}"]`)
    if (card && viewport.current) {
      const offset = card.getBoundingClientRect().bottom - viewport.current.getBoundingClientRect().bottom + inset
      if (offset > 0) viewport.current.scrollBy({ top: offset })
    }
  }, [addedId])

  function startDrag(event: PointerEvent<HTMLDivElement>, id: string) {
    if (event.button !== 0 || drag.current || !surface.current) return
    const { left, top } = surface.current.getBoundingClientRect()
    const position = layout.get(id)
    if (!position) return
    drag.current = { id, offset: { x: event.clientX - left - position.x, y: event.clientY - top - position.y } }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLDivElement>, id: string) {
    if (drag.current?.id !== id || !surface.current) return
    const { left, top, height: surfaceHeight } = surface.current.getBoundingClientRect()
    onMove(id, {
      x: Math.max(inset, Math.min(event.clientX - left - drag.current.offset.x, width - cardWidth - inset)),
      y: Math.max(inset, Math.min(event.clientY - top - drag.current.offset.y, surfaceHeight - cardHeight - inset)),
    })
  }

  return (
    <div
      ref={viewport}
      aria-label="Journey canvas"
      role="region"
      tabIndex={0}
      className="h-[min(49svh,30rem)] min-h-52 overflow-auto rounded-lg border border-border bg-background focus-visible:ring-2 focus-visible:ring-ring lg:h-[min(62svh,42rem)]"
    >
      <div
        ref={surface}
        className="relative w-full min-w-[250px] bg-[radial-gradient(#414141_1px,transparent_1px)] [background-size:20px_20px]"
        style={{ minHeight: "100%", height }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          <defs>
            <marker id="journey-arrow" markerWidth="7" markerHeight="7" refX="7" refY="3.5" orient="auto">
              <path d="M 0 0 L 7 3.5 L 0 7 Z" fill="#a1a1aa" />
            </marker>
          </defs>
          {journey.edges.map(({ from, to }) => {
            const source = layout.get(from)
            const target = layout.get(to)
            return source && target && (
              <path
                key={`${from}:${to}`}
                d={edgePath(source, target)}
                fill="none"
                stroke="#a1a1aa"
                strokeWidth="2"
                markerEnd="url(#journey-arrow)"
              />
            )
          })}
        </svg>
        {journey.nodes.map(({ id, block }) => {
          const { type } = blocks[block]
          const label = labels.get(id) ?? blocks[block].label
          const position = layout.get(id)
          return (
            <div
              key={id}
              data-node-id={id}
              aria-label={label}
              role="group"
              className={cn("absolute flex flex-col rounded-lg border shadow-md", blockColors[type], connectingFrom === id && "ring-2 ring-cyan-300")}
              style={{ left: position?.x, top: position?.y, width: cardWidth, height: cardHeight }}
            >
              <div
                className="flex flex-1 touch-none cursor-grab select-none items-start gap-2 p-3 pb-0 active:cursor-grabbing"
                onPointerDown={(event) => startDrag(event, id)}
                onPointerMove={(event) => move(event, id)}
                onLostPointerCapture={() => { drag.current = null }}
              >
                <Grip className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-white/75">
                    {type === "trigger" ? "Starting point" : type}
                  </div>
                  <div className="text-sm font-medium leading-tight">{label}</div>
                </div>
              </div>
              <div className="flex items-center justify-end">
                <button type="button" onClick={() => onRemove(id)} aria-label={`Remove ${label}`} className="grid size-11 place-items-center text-white/75 hover:text-white">
                  <X className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onConnect(id)}
                  aria-label={`Connect ${label}`}
                  aria-pressed={connectingFrom === id}
                  className="grid size-11 place-items-center text-cyan-200 hover:text-white"
                >
                  <Circle className={cn("size-4", connectingFrom === id && "fill-current")} aria-hidden="true" />
                </button>
              </div>
            </div>
          )
        })}
        {journey.nodes.length === 0 && (
          <p className="absolute inset-x-4 top-1/2 -translate-y-1/2 text-center text-sm text-muted-foreground">
            Add a starting point from Building Blocks.
          </p>
        )}
      </div>
    </div>
  )
}
