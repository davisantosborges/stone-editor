"use client"

import { useState, useCallback, useMemo } from "react"
import { EditorHeader } from "./editor/editor-header"
import { EditorTabs } from "./editor/editor-tabs"
import { EditorWorkspace } from "./editor/editor-workspace"
import { SlabSelectionModal } from "./editor/slab-selection-modal"
import { JobSettingsModal } from "./editor/job-settings-modal"
import type { Tab, Slab, Shape, ShapeGroup, JobArea, SlabPlacement, ShapePlacementInfo } from "@/lib/types"

const INITIAL_SLABS: Slab[] = [
  {
    id: "calacatta-gold",
    name: "Calacatta Gold",
    image: "/calacatta-gold-marble-slab-white-with-gold-veins.jpg",
    dimensions: { width: 120, height: 72 },
  },
  {
    id: "nero-marquina",
    name: "Nero Marquina",
    image: "/nero-marquina-black-marble-slab-with-white-veins.jpg",
    dimensions: { width: 118, height: 70 },
  },
  {
    id: "bianco-carrara",
    name: "Bianco Carrara",
    image: "/bianco-carrara-white-marble-slab-with-gray-veins.jpg",
    dimensions: { width: 122, height: 74 },
  },
  {
    id: "emperador-dark",
    name: "Emperador Dark",
    image: "/emperador-dark-brown-marble-slab-polished.jpg",
    dimensions: { width: 116, height: 68 },
  },
  {
    id: "taj-mahal-quartzite",
    name: "Taj Mahal Quartzite",
    image: "/taj-mahal-quartzite-slab-cream-gold-veins.jpg",
    dimensions: { width: 124, height: 76 },
  },
  {
    id: "absolute-black-granite",
    name: "Absolute Black Granite",
    image: "/absolute-black-granite-slab-polished-dark.jpg",
    dimensions: { width: 120, height: 72 },
  },
]

export function StoneEditor() {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: "job", type: "job", name: "Job", shapes: [], groups: [], placements: [] },
  ])
  const [activeTabId, setActiveTabId] = useState("job")
  const [isSlabModalOpen, setIsSlabModalOpen] = useState(false)
  const [isJobSettingsOpen, setIsJobSettingsOpen] = useState(false)
  const [jobArea, setJobArea] = useState<JobArea>({ width: 120, height: 72 })
  const [selectedShape, setSelectedShape] = useState<Shape | null>(null)
  const [selectedShapeIds, setSelectedShapeIds] = useState<string[]>([])
  const [showGrid, setShowGrid] = useState(true)
  const [snapToGrid, setSnapToGrid] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [stagePosition, setStagePosition] = useState({ x: 0, y: 0 })
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 })
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null)
  const [draggingShape, setDraggingShape] = useState<Shape | null>(null)

  const activeTab = tabs.find((tab) => tab.id === activeTabId)
  const jobTab = tabs.find((tab) => tab.id === "job")
  const jobShapes = jobTab?.shapes || []

  // Compute mapping from shapeId to placement info (slab + position)
  // This is used to show slab textures on shapes in the Job tab
  const shapePlacementMap = useMemo(() => {
    const map = new Map<string, ShapePlacementInfo>()
    tabs.forEach((tab) => {
      if (tab.type === "slab" && tab.slab && tab.placements) {
        tab.placements.forEach((placement) => {
          // First placement wins (shape can only be on one slab)
          if (!map.has(placement.shapeId)) {
            map.set(placement.shapeId, {
              slab: tab.slab!,
              placement,
              tabId: tab.id,
            })
          }
        })
      }
    })
    return map
  }, [tabs])

  const handleAddSlab = useCallback((slab: Slab) => {
    const newTab: Tab = {
      id: `slab-${Date.now()}`,
      type: "slab",
      name: slab.name,
      slab,
      shapes: [],
      groups: [],
      placements: [],
    }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
    setIsSlabModalOpen(false)
  }, [])

  const handleCloseTab = useCallback(
    (tabId: string) => {
      if (tabId === "job") return // Can't close the job tab
      setTabs((prev) => prev.filter((t) => t.id !== tabId))
      if (activeTabId === tabId) {
        setActiveTabId("job")
      }
    },
    [activeTabId],
  )

  const handleShapesChange = useCallback(
    (shapes: Shape[]) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, shapes } : tab)))
    },
    [activeTabId],
  )

  const handleGroupsChange = useCallback(
    (groups: ShapeGroup[]) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, groups } : tab)))
    },
    [activeTabId],
  )

  const handleSelectShape = useCallback((shape: Shape | null) => {
    setSelectedShape(shape)
    setSelectedShapeIds(shape ? [shape.id] : [])
  }, [])

  const handleSelectShapeIds = useCallback(
    (ids: string[]) => {
      setSelectedShapeIds(ids)
      if (ids.length === 1 && activeTab) {
        const shape = activeTab.shapes.find((s) => s.id === ids[0])
        setSelectedShape(shape || null)
      } else {
        setSelectedShape(null)
      }
    },
    [activeTab],
  )

  const handleUpdateShape = useCallback(
    (updatedShape: Shape) => {
      setTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTabId
            ? {
                ...tab,
                shapes: tab.shapes.map((s) => (s.id === updatedShape.id ? updatedShape : s)),
              }
            : tab,
        ),
      )
      setSelectedShape(updatedShape)
    },
    [activeTabId],
  )

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev * 1.25, 5)) // Max 5x zoom
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev / 1.25, 0.1)) // Min 0.1x zoom
  }, [])

  const handleFitToScreen = useCallback(() => {
    const shapes = activeTab?.shapes || []
    if (shapes.length === 0) {
      // Reset to default if no shapes
      setZoom(1)
      setStagePosition({ x: 0, y: 0 })
      return
    }

    // Calculate bounding box of all shapes
    let minX = Number.POSITIVE_INFINITY
    let minY = Number.POSITIVE_INFINITY
    let maxX = Number.NEGATIVE_INFINITY
    let maxY = Number.NEGATIVE_INFINITY

    shapes.forEach((shape) => {
      minX = Math.min(minX, shape.x)
      minY = Math.min(minY, shape.y)
      maxX = Math.max(maxX, shape.x + shape.width)
      maxY = Math.max(maxY, shape.y + shape.height)
    })

    const contentWidth = maxX - minX
    const contentHeight = maxY - minY

    // Add padding
    const padding = 50
    const availableWidth = canvasSize.width - padding * 2
    const availableHeight = canvasSize.height - padding * 2

    // Calculate scale to fit
    const scaleX = availableWidth / contentWidth
    const scaleY = availableHeight / contentHeight
    const newZoom = Math.min(scaleX, scaleY, 2) // Cap at 2x

    // Calculate position to center content
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2
    const newX = canvasSize.width / 2 - centerX * newZoom
    const newY = canvasSize.height / 2 - centerY * newZoom

    setZoom(newZoom)
    setStagePosition({ x: newX, y: newY })
  }, [activeTab?.shapes, canvasSize])

  const handleCanvasSizeChange = useCallback((size: { width: number; height: number }) => {
    setCanvasSize(size)
  }, [])

  const handleRenameTab = useCallback((tabId: string, newName: string) => {
    setTabs((prev) => prev.map((tab) => (tab.id === tabId ? { ...tab, name: newName } : tab)))
  }, [])

  const handleSaveJobSettings = useCallback((newJobArea: JobArea, newJobName: string) => {
    setJobArea(newJobArea)
    // Update the job tab name
    setTabs((prev) => prev.map((tab) => (tab.id === "job" ? { ...tab, name: newJobName } : tab)))
  }, [])

  const jobName = jobTab?.name || "Job"

  const handlePlacementsChange = useCallback(
    (placements: SlabPlacement[]) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, placements } : tab)))
    },
    [activeTabId],
  )

  const handleTabChange = useCallback((tabId: string) => {
    setActiveTabId(tabId)
    setSelectedShape(null)
    setSelectedShapeIds([])
    setSelectedPlacementId(null)
  }, [])

  return (
    <div className="flex h-screen w-screen flex-col bg-background">
      <EditorHeader
        onAddSlab={() => setIsSlabModalOpen(true)}
        onOpenJobSettings={() => setIsJobSettingsOpen(true)}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid((prev) => !prev)}
        snapToGrid={snapToGrid}
        onToggleSnapToGrid={() => setSnapToGrid((prev) => !prev)}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitToScreen={handleFitToScreen}
        jobArea={jobArea}
      />
      <EditorTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onTabChange={handleTabChange}
        onCloseTab={handleCloseTab}
        onRenameTab={handleRenameTab}
      />
      {activeTab && (
        <EditorWorkspace
          tab={activeTab}
          jobShapes={jobShapes}
          selectedShape={selectedShape}
          selectedShapeIds={selectedShapeIds}
          onShapesChange={handleShapesChange}
          onGroupsChange={handleGroupsChange}
          onSelectShape={handleSelectShape}
          onSelectShapeIds={handleSelectShapeIds}
          onUpdateShape={handleUpdateShape}
          showGrid={showGrid}
          snapToGrid={snapToGrid}
          zoom={zoom}
          stagePosition={stagePosition}
          onZoomChange={setZoom}
          onStagePositionChange={setStagePosition}
          onCanvasSizeChange={handleCanvasSizeChange}
          jobArea={jobArea}
          placements={activeTab.placements || []}
          onPlacementsChange={handlePlacementsChange}
          selectedPlacementId={selectedPlacementId}
          onSelectPlacement={setSelectedPlacementId}
          onDragShapeStart={setDraggingShape}
          draggingShape={draggingShape}
          shapePlacementMap={shapePlacementMap}
        />
      )}
      <SlabSelectionModal
        open={isSlabModalOpen}
        onOpenChange={setIsSlabModalOpen}
        slabs={INITIAL_SLABS}
        onSelectSlab={handleAddSlab}
      />
      <JobSettingsModal
        open={isJobSettingsOpen}
        onOpenChange={setIsJobSettingsOpen}
        jobArea={jobArea}
        jobName={jobName}
        onSave={handleSaveJobSettings}
      />
    </div>
  )
}
