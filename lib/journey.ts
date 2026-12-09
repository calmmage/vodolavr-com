import { services, type ServiceId } from "./services"

export type BlockType = "trigger" | "action" | "outcome"

export const blockGroups = [
  { type: "trigger", label: "Starting points" },
  { type: "action", label: "Actions" },
  { type: "outcome", label: "Outcomes" },
] as const

const prototype = ["llm-integration", "prompt-engineering"] as const
const implementation = ["llm-integration", "infrastructure-setup", "continuous-improvement"] as const

export const blocks = {
  explore: { type: "trigger", label: "I feel like missing out on AI, but don't know where to start" },
  goal: { type: "trigger", label: "I have a clear AI goal in mind" },
  problem: { type: "trigger", label: "I have an AI problem that needs solving" },
  discovery: { type: "action", label: "Discovery call", services: ["ai-strategy-consulting"] },
  workshop: { type: "action", label: "Workshop", services: ["team-training"] },
  prototype: { type: "action", label: "Prototype development", services: prototype },
  implementation: { type: "action", label: "Implementation", services: implementation },
  consultation: { type: "outcome", label: "Consultation", services: ["ai-strategy-consulting"] },
  built: { type: "outcome", label: "Building a prototype", services: prototype },
  implemented: { type: "outcome", label: "Full implementation", services: implementation },
  success: { type: "outcome", label: "Success!" },
  fail: { type: "outcome", label: "Fail" },
} as const satisfies Record<string, { type: BlockType; label: string; services?: readonly ServiceId[] }>

export type BlockId = keyof typeof blocks

export interface JourneyNode {
  id: string
  block: BlockId
}

export interface JourneyEdge {
  from: string
  to: string
}

export interface Journey {
  nodes: JourneyNode[]
  edges: JourneyEdge[]
}

export const defaultJourney: Journey = {
  nodes: [
    { id: "1", block: "goal" },
    { id: "2", block: "discovery" },
    { id: "3", block: "prototype" },
    { id: "4", block: "built" },
  ],
  edges: [
    { from: "1", to: "2" },
    { from: "2", to: "3" },
    { from: "3", to: "4" },
  ],
}

export function getNodeLabels(nodes: readonly JourneyNode[]) {
  const counts = new Map<BlockId, number>()
  const seen = new Map<BlockId, number>()

  for (const { block } of nodes) counts.set(block, (counts.get(block) ?? 0) + 1)

  return new Map(nodes.map(({ id, block }) => {
    const index = (seen.get(block) ?? 0) + 1
    seen.set(block, index)
    const { label } = blocks[block]
    return [id, counts.get(block) === 1 ? label : `${label} (${index})`]
  }))
}

export function recommendServices(journey: Journey, triggerId: string) {
  const byId = new Map(journey.nodes.map((node) => [node.id, blocks[node.block]]))
  const visited = new Set<string>()
  const matches = new Set<ServiceId>()
  const pending = [triggerId]

  for (const id of pending) {
    const block = byId.get(id)
    if (!block || visited.has(id) || (block.type === "trigger" && id !== triggerId)) continue

    visited.add(id)
    if ("services" in block) {
      for (const service of block.services) matches.add(service)
    }
    for (const edge of journey.edges) {
      if (edge.from === id) pending.push(edge.to)
    }
  }

  return services.filter((service) => matches.has(service.id))
}
