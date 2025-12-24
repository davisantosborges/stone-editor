"use client"

import { useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MousePointer2, Square, Triangle, Circle, Group, Ungroup, Copy, Trash2, Move, RotateCw } from "lucide-react"
import type { Shape, ShapeGroup } from "@/lib/types"
import { inchesToPixels } from "@/lib/types"

interface ToolbarProps {
  shapes: Shape[]
  groups: ShapeGroup[]
  selectedShapeIds: string[]
  onShapesChange: (shapes: Shape[]) => void
  onGroupsChange: (groups: ShapeGroup[]) => void
  onSelectShapeIds: (ids: string[]) => void
  selectedShape: Shape | null
}

export function Toolbar({
  shapes,
  groups,
  selectedShapeIds,
  onShapesChange,
  onGroupsChange,
  onSelectShapeIds,
  selectedShape,
}: ToolbarProps) {
  const addShape = (type: Shape["type"]) => {
    const newShape: Shape = {
      id: `shape-${Date.now()}`,
      type,
      x: inchesToPixels(10 + Math.random() * 20), // 10-30 inches from left
      y: inchesToPixels(10 + Math.random() * 20), // 10-30 inches from top
      width: type === "circle" ? inchesToPixels(8) : inchesToPixels(12), // 8in or 12in
      height: type === "circle" ? inchesToPixels(8) : type === "triangle" ? inchesToPixels(10) : inchesToPixels(8), // 8in, 10in, or 8in
      rotation: 0,
      fill: "#4a5568",
      stroke: "#2d3748",
      strokeWidth: 2,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${shapes.length + 1}`,
    }
    onShapesChange([...shapes, newShape])
  }

  const deleteSelected = () => {
    if (selectedShapeIds.length > 0) {
      // Remove shapes and clean up any groups that reference them
      const newShapes = shapes.filter((s) => !selectedShapeIds.includes(s.id))
      const newGroups = groups
        .map((g) => ({
          ...g,
          shapeIds: g.shapeIds.filter((id) => !selectedShapeIds.includes(id)),
        }))
        .filter((g) => g.shapeIds.length > 1) // Remove groups with less than 2 shapes
      onShapesChange(newShapes)
      onGroupsChange(newGroups)
      onSelectShapeIds([])
    }
  }

  const duplicateSelected = () => {
    if (selectedShape) {
      const duplicate: Shape = {
        ...selectedShape,
        id: `shape-${Date.now()}`,
        x: selectedShape.x + 20,
        y: selectedShape.y + 20,
        name: `${selectedShape.name} (copy)`,
        groupId: undefined, // Don't copy group membership
      }
      onShapesChange([...shapes, duplicate])
    }
  }

  const handleGroup = useCallback(() => {
    if (selectedShapeIds.length < 2) return

    const newGroupId = `group-${Date.now()}`
    const newGroup: ShapeGroup = {
      id: newGroupId,
      name: `Group ${groups.length + 1}`,
      shapeIds: selectedShapeIds,
    }

    // Update shapes with group ID
    const newShapes = shapes.map((s) => (selectedShapeIds.includes(s.id) ? { ...s, groupId: newGroupId } : s))

    onShapesChange(newShapes)
    onGroupsChange([...groups, newGroup])
  }, [selectedShapeIds, shapes, groups, onShapesChange, onGroupsChange])

  const handleUngroup = useCallback(() => {
    if (selectedShapeIds.length === 0) return

    // Find groups that contain any of the selected shapes
    const selectedShapes = shapes.filter((s) => selectedShapeIds.includes(s.id))
    const groupIdsToRemove = new Set(selectedShapes.map((s) => s.groupId).filter(Boolean))

    if (groupIdsToRemove.size === 0) return

    // Remove groupId from all shapes in those groups
    const newShapes = shapes.map((s) =>
      s.groupId && groupIdsToRemove.has(s.groupId) ? { ...s, groupId: undefined } : s,
    )

    // Remove the groups
    const newGroups = groups.filter((g) => !groupIdsToRemove.has(g.id))

    onShapesChange(newShapes)
    onGroupsChange(newGroups)
  }, [selectedShapeIds, shapes, groups, onShapesChange, onGroupsChange])

  // Check if selected shapes can be grouped (2+ shapes, not all in same group)
  const canGroup = selectedShapeIds.length >= 2

  // Check if any selected shape is in a group
  const canUngroup = selectedShapeIds.some((id) => {
    const shape = shapes.find((s) => s.id === id)
    return shape?.groupId
  })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip if user is typing in an input field
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      // Ctrl+G or Cmd+G for grouping
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "g" && !e.shiftKey) {
        e.preventDefault()
        if (canGroup) {
          handleGroup()
        }
      }
      // Ctrl+Shift+G or Cmd+Shift+G for ungrouping
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "g") {
        e.preventDefault()
        if (canUngroup) {
          handleUngroup()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [canGroup, canUngroup, handleGroup, handleUngroup])

  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-border bg-card py-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MousePointer2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Select</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Move className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Pan</TooltipContent>
        </Tooltip>

        <Separator className="my-1 w-8" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => addShape("rectangle")}>
              <Square className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Rectangle</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => addShape("triangle")}>
              <Triangle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Triangle</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => addShape("circle")}>
              <Circle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Circle</TooltipContent>
        </Tooltip>

        <Separator className="my-1 w-8" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handleGroup} disabled={!canGroup}>
              <Group className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {canGroup ? "Group Selected (Ctrl+G)" : "Select 2+ shapes to group"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handleUngroup} disabled={!canUngroup}>
              <Ungroup className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {canUngroup ? "Ungroup (Ctrl+Shift+G)" : "Select grouped shapes to ungroup"}
          </TooltipContent>
        </Tooltip>

        <Separator className="my-1 w-8" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <RotateCw className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Rotate</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={duplicateSelected}
              disabled={!selectedShape}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Duplicate</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-destructive hover:bg-destructive/10"
              onClick={deleteSelected}
              disabled={selectedShapeIds.length === 0}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Delete</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
