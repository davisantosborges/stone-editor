"use client"

import type React from "react"

import { useMemo } from "react"
import { Square, Circle, Triangle, Check, GripVertical } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import type { Shape, SlabPlacement } from "@/lib/types"
import { pixelsToInches } from "@/lib/types"

interface SlabShapeListProps {
  jobShapes: Shape[]
  placements: SlabPlacement[]
  onDragStart: (shape: Shape) => void
  selectedPlacementId: string | null
  onSelectPlacement: (placementId: string | null) => void
}

function ShapeIcon({ type, className }: { type: Shape["type"]; className?: string }) {
  switch (type) {
    case "rectangle":
      return <Square className={className} />
    case "circle":
      return <Circle className={className} />
    case "triangle":
      return <Triangle className={className} />
  }
}

export function SlabShapeList({
  jobShapes,
  placements,
  onDragStart,
  selectedPlacementId,
  onSelectPlacement,
}: SlabShapeListProps) {
  const placedShapeIds = useMemo(() => new Set(placements.map((p) => p.shapeId)), [placements])

  const handleDragStart = (e: React.DragEvent, shape: Shape) => {
    e.dataTransfer.setData("application/json", JSON.stringify(shape))
    e.dataTransfer.effectAllowed = "copy"
    onDragStart(shape)
  }

  const placementsByShapeId = useMemo(() => {
    const map = new Map<string, SlabPlacement>()
    placements.forEach((p) => map.set(p.shapeId, p))
    return map
  }, [placements])

  return (
    <div className="w-56 shrink-0 border-l border-border bg-card flex flex-col">
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-medium text-foreground uppercase tracking-wide">Job Shapes</h3>
        <p className="text-xs text-muted-foreground mt-1">Drag shapes onto the slab</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {jobShapes.length === 0 ? (
            <p className="text-xs text-muted-foreground p-2">No shapes in job. Create shapes in the Job tab first.</p>
          ) : (
            jobShapes.map((shape) => {
              const isPlaced = placedShapeIds.has(shape.id)
              const placement = placementsByShapeId.get(shape.id)
              const isSelected = placement?.id === selectedPlacementId

              return (
                <div
                  key={shape.id}
                  draggable={!isPlaced}
                  onDragStart={(e) => handleDragStart(e, shape)}
                  onClick={() => {
                    if (isPlaced && placement) {
                      onSelectPlacement(isSelected ? null : placement.id)
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2 p-2 rounded-md text-xs transition-colors",
                    isPlaced
                      ? isSelected
                        ? "bg-primary/20 border border-primary"
                        : "bg-secondary/50 cursor-pointer hover:bg-secondary"
                      : "cursor-grab hover:bg-secondary active:cursor-grabbing border border-transparent",
                  )}
                >
                  {!isPlaced && <GripVertical className="h-3 w-3 text-muted-foreground shrink-0" />}
                  {isPlaced && <Check className="h-3 w-3 text-green-500 shrink-0" />}
                  <div
                    className="w-4 h-4 rounded-sm border border-border shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: shape.fill }}
                  >
                    <ShapeIcon type={shape.type} className="h-2.5 w-2.5 text-white mix-blend-difference" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{shape.name}</div>
                    <div className="text-muted-foreground">
                      {pixelsToInches(shape.width).toFixed(1)}" × {pixelsToInches(shape.height).toFixed(1)}"
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      {placements.length > 0 && (
        <div className="p-3 border-t border-border">
          <div className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{placements.length}</span> of{" "}
            <span className="font-medium text-foreground">{jobShapes.length}</span> shapes placed
          </div>
        </div>
      )}
    </div>
  )
}
