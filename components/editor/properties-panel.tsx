"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Group } from "lucide-react"
import type { Shape, ShapeGroup } from "@/lib/types"
import { pixelsToInches, inchesToPixels } from "@/lib/types"

interface PropertiesPanelProps {
  selectedShape: Shape | null
  selectedShapeIds: string[]
  shapes: Shape[]
  groups: ShapeGroup[]
  onUpdateShape: (shape: Shape) => void
}

function NumberInput({
  value,
  onChange,
  className,
}: {
  value: number
  onChange: (value: number) => void
  className?: string
}) {
  const [localValue, setLocalValue] = useState(String(value))

  useEffect(() => {
    setLocalValue(String(value))
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setLocalValue(newValue)

    const parsed = Number.parseFloat(newValue)
    if (!Number.isNaN(parsed)) {
      onChange(parsed)
    }
  }

  const handleBlur = () => {
    const parsed = Number.parseFloat(localValue)
    if (Number.isNaN(parsed) || localValue === "") {
      setLocalValue(String(value))
    }
  }

  return (
    <Input
      type="text"
      inputMode="numeric"
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  )
}

function InchInput({
  valueInPixels,
  onChange,
  className,
  decimals = 2,
}: {
  valueInPixels: number
  onChange: (valueInPixels: number) => void
  className?: string
  decimals?: number
}) {
  const inchValue = pixelsToInches(valueInPixels)
  const [localValue, setLocalValue] = useState(inchValue.toFixed(decimals))

  useEffect(() => {
    setLocalValue(pixelsToInches(valueInPixels).toFixed(decimals))
  }, [valueInPixels, decimals])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setLocalValue(newValue)

    const parsed = Number.parseFloat(newValue)
    if (!Number.isNaN(parsed)) {
      onChange(inchesToPixels(parsed))
    }
  }

  const handleBlur = () => {
    const parsed = Number.parseFloat(localValue)
    if (Number.isNaN(parsed) || localValue === "") {
      setLocalValue(pixelsToInches(valueInPixels).toFixed(decimals))
    }
  }

  return (
    <Input
      type="text"
      inputMode="numeric"
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  )
}

export function PropertiesPanel({
  selectedShape,
  selectedShapeIds,
  shapes,
  groups,
  onUpdateShape,
}: PropertiesPanelProps) {
  if (selectedShapeIds.length > 1) {
    const selectedShapes = shapes.filter((s) => selectedShapeIds.includes(s.id))
    const groupIds = new Set(selectedShapes.map((s) => s.groupId).filter(Boolean))
    const isGrouped = groupIds.size > 0

    return (
      <div className="w-56 shrink-0 border-l border-border bg-card overflow-y-auto">
        <div className="p-3 border-b border-border">
          <h3 className="text-xs font-medium text-foreground uppercase tracking-wide">Multi-Selection</h3>
        </div>

        <div className="p-3 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Selected Shapes</Label>
            <div className="text-sm font-medium">{selectedShapeIds.length} shapes</div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">Shapes</Label>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {selectedShapes.map((shape) => (
                <div key={shape.id} className="flex items-center gap-2 text-xs p-1.5 bg-secondary/50 rounded">
                  <div className="w-3 h-3 rounded-sm border border-border" style={{ backgroundColor: shape.fill }} />
                  <span className="truncate flex-1">{shape.name}</span>
                  <span className="text-muted-foreground capitalize">{shape.type}</span>
                </div>
              ))}
            </div>
          </div>

          {isGrouped && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide">Group Info</Label>
                <div className="flex items-center gap-2">
                  <Group className="h-4 w-4 text-primary" />
                  <span className="text-xs">Shapes are grouped</span>
                </div>
                <p className="text-xs text-muted-foreground">Use Ctrl+Shift+G or the Ungroup button to ungroup</p>
              </div>
            </>
          )}

          {!isGrouped && selectedShapeIds.length >= 2 && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide">Grouping</Label>
                <p className="text-xs text-muted-foreground">Use Ctrl+G or the Group button to group these shapes</p>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  if (!selectedShape) {
    return (
      <div className="w-56 shrink-0 border-l border-border bg-card p-3">
        <p className="text-xs text-muted-foreground">No shape selected</p>
        <p className="text-xs text-muted-foreground mt-1">Select a shape to view its properties</p>
        <p className="text-xs text-muted-foreground mt-3">Tip: Hold Shift and click to select multiple shapes</p>
      </div>
    )
  }

  const handleChange = (key: keyof Shape, value: string | number) => {
    onUpdateShape({ ...selectedShape, [key]: value })
  }

  const handleNumberChange = (key: keyof Shape, value: number) => {
    onUpdateShape({ ...selectedShape, [key]: value })
  }

  const shapeGroup = selectedShape.groupId ? groups.find((g) => g.id === selectedShape.groupId) : null

  return (
    <div className="w-56 shrink-0 border-l border-border bg-card overflow-y-auto">
      <div className="p-3 border-b border-border">
        <h3 className="text-xs font-medium text-foreground uppercase tracking-wide">Properties</h3>
      </div>

      <div className="p-3 space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Name</Label>
          <Input
            value={selectedShape.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        {/* Type badge */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Type</Label>
          <div className="flex items-center gap-2">
            <div className="px-2 py-1 bg-secondary rounded text-xs capitalize inline-block">{selectedShape.type}</div>
            {shapeGroup && (
              <Badge variant="outline" className="text-xs gap-1">
                <Group className="h-3 w-3" />
                {shapeGroup.name}
              </Badge>
            )}
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Position</Label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">X (in)</Label>
              <InchInput
                valueInPixels={selectedShape.x}
                onChange={(v) => handleNumberChange("x", v)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Y (in)</Label>
              <InchInput
                valueInPixels={selectedShape.y}
                onChange={(v) => handleNumberChange("y", v)}
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Size</Label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Width (in)</Label>
              <InchInput
                valueInPixels={selectedShape.width}
                onChange={(v) => handleNumberChange("width", v)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Height (in)</Label>
              <InchInput
                valueInPixels={selectedShape.height}
                onChange={(v) => handleNumberChange("height", v)}
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Rotation */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Rotation (°)</Label>
          <NumberInput
            value={selectedShape.rotation}
            onChange={(v) => handleNumberChange("rotation", v)}
            className="h-8 text-xs"
          />
        </div>

        <Separator />

        {/* Appearance */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground uppercase tracking-wide">Appearance</Label>
          <div className="space-y-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Fill</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={selectedShape.fill}
                  onChange={(e) => handleChange("fill", e.target.value)}
                  className="h-8 w-8 rounded border border-border cursor-pointer"
                />
                <Input
                  value={selectedShape.fill}
                  onChange={(e) => handleChange("fill", e.target.value)}
                  className="h-8 text-xs flex-1"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Stroke</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={selectedShape.stroke}
                  onChange={(e) => handleChange("stroke", e.target.value)}
                  className="h-8 w-8 rounded border border-border cursor-pointer"
                />
                <Input
                  value={selectedShape.stroke}
                  onChange={(e) => handleChange("stroke", e.target.value)}
                  className="h-8 text-xs flex-1"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Stroke Width</Label>
              <NumberInput
                value={selectedShape.strokeWidth}
                onChange={(v) => handleNumberChange("strokeWidth", v)}
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        {shapeGroup && (
          <>
            <Separator />
            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground uppercase tracking-wide">Group</Label>
              <div className="text-xs text-muted-foreground">
                Part of "{shapeGroup.name}" ({shapeGroup.shapeIds.length} shapes)
              </div>
              <p className="text-xs text-muted-foreground">Click to select all grouped shapes together</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
