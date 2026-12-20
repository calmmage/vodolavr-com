"use client"

import { Plus } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { blockGroups, blocks, type BlockId, type BlockType } from "@/lib/journey"

export const blockColors: Record<BlockType, string> = {
  trigger: "border-blue-400/60 bg-blue-950",
  action: "border-emerald-400/60 bg-emerald-950",
  outcome: "border-violet-400/60 bg-violet-950",
}

const options = (Object.keys(blocks) as BlockId[]).map((id) => ({ id, ...blocks[id] }))

export function JourneyPalette({ onAdd }: { onAdd: (block: BlockId) => void }) {
  return (
    <aside className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold">Building Blocks</h2>
      <select
        aria-label="Add a block"
        className="min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm lg:hidden"
        value=""
        onChange={(event) => {
          const option = options.find(({ id }) => id === event.currentTarget.value)
          if (option) onAdd(option.id)
        }}
      >
        <option value="" disabled>Add a block</option>
        {blockGroups.map(({ type, label }) => (
          <optgroup key={type} label={label}>
            {options.filter((option) => option.type === type).map(({ id, label }) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </optgroup>
        ))}
      </select>
      <Tabs defaultValue="trigger" className="hidden lg:flex">
        <TabsList aria-label="Block types" className="w-full">
          {blockGroups.map(({ type, label }) => (
            <TabsTrigger key={type} value={type} className="text-xs">{label}</TabsTrigger>
          ))}
        </TabsList>
        {blockGroups.map(({ type }) => (
          <TabsContent key={type} value={type}>
            <div className="space-y-2 py-1">
              {options.filter((option) => option.type === type).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onAdd(id)}
                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border bg-background p-3 text-left text-sm hover:border-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {label}
                  <Plus className="size-4 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </aside>
  )
}
