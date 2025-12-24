"use client"

import { Toolbar } from "./toolbar"
import { PropertiesPanel } from "./properties-panel"
import { SlabShapeList } from "./slab-shape-list"
import { Canvas } from "./canvas"
import type { Tab, Shape, ShapeGroup, JobArea, SlabPlacement, ShapePlacementInfo } from "@/lib/types"

interface EditorWorkspaceProps {
  tab: Tab
  jobShapes: Shape[] // Add job shapes for slab tabs
  selectedShape: Shape | null
  selectedShapeIds: string[]
  onShapesChange: (shapes: Shape[]) => void
  onGroupsChange: (groups: ShapeGroup[]) => void
  onSelectShape: (shape: Shape | null) => void
  onSelectShapeIds: (ids: string[]) => void
  onUpdateShape: (shape: Shape) => void
  showGrid: boolean
  snapToGrid: boolean
  zoom: number
  stagePosition: { x: number; y: number }
  onZoomChange: (zoom: number) => void
  onStagePositionChange: (pos: { x: number; y: number }) => void
  onCanvasSizeChange: (size: { width: number; height: number }) => void
  jobArea: JobArea
  placements: SlabPlacement[]
  onPlacementsChange: (placements: SlabPlacement[]) => void
  selectedPlacementId: string | null
  onSelectPlacement: (placementId: string | null) => void
  onDragShapeStart: (shape: Shape) => void
  draggingShape: Shape | null
  shapePlacementMap: Map<string, ShapePlacementInfo>
}

export function EditorWorkspace({
  tab,
  jobShapes,
  selectedShape,
  selectedShapeIds,
  onShapesChange,
  onGroupsChange,
  onSelectShape,
  onSelectShapeIds,
  onUpdateShape,
  showGrid,
  snapToGrid,
  zoom,
  stagePosition,
  onZoomChange,
  onStagePositionChange,
  onCanvasSizeChange,
  jobArea,
  placements,
  onPlacementsChange,
  selectedPlacementId,
  onSelectPlacement,
  onDragShapeStart,
  draggingShape,
  shapePlacementMap,
}: EditorWorkspaceProps) {
  const isSlabTab = tab.type === "slab"

  return (
    <div className="flex flex-1 overflow-hidden">
      {!isSlabTab && (
        <Toolbar
          shapes={tab.shapes}
          groups={tab.groups}
          selectedShapeIds={selectedShapeIds}
          onShapesChange={onShapesChange}
          onGroupsChange={onGroupsChange}
          onSelectShapeIds={onSelectShapeIds}
          selectedShape={selectedShape}
        />
      )}
      <Canvas
        tab={tab}
        shapes={tab.shapes}
        groups={tab.groups}
        selectedShape={selectedShape}
        selectedShapeIds={selectedShapeIds}
        onShapesChange={onShapesChange}
        onSelectShape={onSelectShape}
        onSelectShapeIds={onSelectShapeIds}
        showGrid={showGrid}
        snapToGrid={snapToGrid}
        zoom={zoom}
        stagePosition={stagePosition}
        onZoomChange={onZoomChange}
        onStagePositionChange={onStagePositionChange}
        onCanvasSizeChange={onCanvasSizeChange}
        jobArea={jobArea}
        jobShapes={jobShapes}
        placements={placements}
        onPlacementsChange={onPlacementsChange}
        selectedPlacementId={selectedPlacementId}
        onSelectPlacement={onSelectPlacement}
        draggingShape={draggingShape}
        shapePlacementMap={shapePlacementMap}
      />
      {isSlabTab ? (
        <SlabShapeList
          jobShapes={jobShapes}
          placements={placements}
          onDragStart={onDragShapeStart}
          selectedPlacementId={selectedPlacementId}
          onSelectPlacement={onSelectPlacement}
        />
      ) : (
        <PropertiesPanel
          selectedShape={selectedShape}
          selectedShapeIds={selectedShapeIds}
          shapes={tab.shapes}
          groups={tab.groups}
          onUpdateShape={onUpdateShape}
        />
      )}
    </div>
  )
}
