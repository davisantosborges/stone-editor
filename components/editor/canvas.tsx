"use client"
import { useRef, useEffect, useState, useCallback, useMemo } from "react"
import Konva from "konva"
import type { Tab, Shape, ShapeGroup, JobArea, SlabPlacement, ShapePlacementInfo } from "@/lib/types"
import { PIXELS_PER_INCH, PIXELS_PER_FOOT, inchesToPixels } from "@/lib/types"
import { CutShapePreview } from "./cut-shape-preview"

const GRID_SIZE = PIXELS_PER_INCH // 1 inch = 10px (minor grid)
const MAJOR_GRID_SIZE = PIXELS_PER_FOOT // 1 foot = 120px (major grid)

interface CanvasProps {
  tab: Tab
  shapes: Shape[]
  groups: ShapeGroup[]
  selectedShape: Shape | null
  selectedShapeIds: string[]
  onShapesChange: (shapes: Shape[]) => void
  onSelectShape: (shape: Shape | null) => void
  onSelectShapeIds: (ids: string[]) => void
  showGrid: boolean
  snapToGrid: boolean
  zoom: number
  stagePosition: { x: number; y: number }
  onZoomChange: (zoom: number) => void
  onStagePositionChange: (pos: { x: number; y: number }) => void
  onCanvasSizeChange: (size: { width: number; height: number }) => void
  jobArea: JobArea
  jobShapes?: Shape[]
  placements?: SlabPlacement[]
  onPlacementsChange?: (placements: SlabPlacement[]) => void
  selectedPlacementId?: string | null
  onSelectPlacement?: (placementId: string | null) => void
  draggingShape?: Shape | null
  shapePlacementMap?: Map<string, ShapePlacementInfo>
}

export function Canvas({
  tab,
  shapes,
  groups,
  selectedShape,
  selectedShapeIds,
  onShapesChange,
  onSelectShape,
  onSelectShapeIds,
  showGrid,
  snapToGrid,
  zoom,
  stagePosition,
  onZoomChange,
  onStagePositionChange,
  onCanvasSizeChange,
  jobArea,
  jobShapes = [],
  placements = [],
  onPlacementsChange,
  selectedPlacementId,
  onSelectPlacement,
  draggingShape,
  shapePlacementMap,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const konvaContainerRef = useRef<HTMLDivElement | null>(null)
  const isMountedRef = useRef(true)
  const stageRef = useRef<Konva.Stage | null>(null)
  const layerRef = useRef<Konva.Layer | null>(null)
  const gridLayerRef = useRef<Konva.Layer | null>(null)
  const transformerRef = useRef<Konva.Transformer | null>(null)
  const shapesMapRef = useRef<Map<string, Konva.Shape>>(new Map())
  const groupsMapRef = useRef<Map<string, Konva.Group>>(new Map())
  const placementsMapRef = useRef<Map<string, Konva.Group>>(new Map())
  const slabImagesRef = useRef<Map<string, HTMLImageElement>>(new Map())
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 })
  const [loadedSlabImages, setLoadedSlabImages] = useState<Set<string>>(new Set())

  const shapesRef = useRef(shapes)
  const groupsRef = useRef(groups)
  const onShapesChangeRef = useRef(onShapesChange)
  const onSelectShapeRef = useRef(onSelectShape)
  const onSelectShapeIdsRef = useRef(onSelectShapeIds)
  const selectedShapeRef = useRef(selectedShape)
  const selectedShapeIdsRef = useRef(selectedShapeIds)
  const jobAreaRef = useRef(jobArea)
  const snapToGridRef = useRef(snapToGrid)
  const placementsRef = useRef(placements)
  const onPlacementsChangeRef = useRef(onPlacementsChange)
  const selectedPlacementIdRef = useRef(selectedPlacementId)
  const onSelectPlacementRef = useRef(onSelectPlacement)
  const jobShapesRef = useRef(jobShapes)
  const shapePlacementMapRef = useRef(shapePlacementMap)

  const zoomRef = useRef(zoom)
  const stagePositionRef = useRef(stagePosition)

  const isSlabTab = tab.type === "slab"

  // Get selected placement and corresponding shape for cut preview
  const selectedPlacementData = useMemo(() => {
    if (!isSlabTab || !selectedPlacementId || !tab.slab) return null
    
    const placement = placements.find((p) => p.id === selectedPlacementId)
    if (!placement) return null
    
    const shape = jobShapes.find((s) => s.id === placement.shapeId)
    if (!shape) return null
    
    return { placement, shape, slab: tab.slab }
  }, [isSlabTab, selectedPlacementId, placements, jobShapes, tab.slab])

  useEffect(() => {
    shapesRef.current = shapes
  }, [shapes])

  useEffect(() => {
    groupsRef.current = groups
  }, [groups])

  useEffect(() => {
    onShapesChangeRef.current = onShapesChange
  }, [onShapesChange])

  useEffect(() => {
    onSelectShapeRef.current = onSelectShape
  }, [onSelectShape])

  useEffect(() => {
    onSelectShapeIdsRef.current = onSelectShapeIds
  }, [onSelectShapeIds])

  useEffect(() => {
    selectedShapeRef.current = selectedShape
  }, [selectedShape])

  useEffect(() => {
    selectedShapeIdsRef.current = selectedShapeIds
  }, [selectedShapeIds])

  useEffect(() => {
    jobAreaRef.current = jobArea
  }, [jobArea])

  useEffect(() => {
    snapToGridRef.current = snapToGrid
  }, [snapToGrid])

  useEffect(() => {
    placementsRef.current = placements
  }, [placements])

  useEffect(() => {
    onPlacementsChangeRef.current = onPlacementsChange
  }, [onPlacementsChange])

  useEffect(() => {
    selectedPlacementIdRef.current = selectedPlacementId
  }, [selectedPlacementId])

  useEffect(() => {
    onSelectPlacementRef.current = onSelectPlacement
  }, [onSelectPlacement])

  useEffect(() => {
    jobShapesRef.current = jobShapes
  }, [jobShapes])

  useEffect(() => {
    shapePlacementMapRef.current = shapePlacementMap
  }, [shapePlacementMap])

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  useEffect(() => {
    stagePositionRef.current = stagePosition
  }, [stagePosition])

  // Preload slab images for shapes that have placements (for texture preview in Job tab)
  useEffect(() => {
    if (!shapePlacementMap || isSlabTab) return

    const slabsToLoad = new Set<string>()
    shapePlacementMap.forEach((info) => {
      if (!slabImagesRef.current.has(info.slab.id)) {
        slabsToLoad.add(info.slab.id)
      }
    })

    slabsToLoad.forEach((slabId) => {
      const slabInfo = Array.from(shapePlacementMap.values()).find((info) => info.slab.id === slabId)
      if (!slabInfo) return

      const img = new window.Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        if (!isMountedRef.current) return
        slabImagesRef.current.set(slabId, img)
        setLoadedSlabImages((prev) => new Set([...prev, slabId]))
      }
      img.src = slabInfo.slab.image
    })
  }, [shapePlacementMap, isSlabTab])

  const getGroupShapeIds = useCallback((shapeId: string): string[] => {
    const shape = shapesRef.current.find((s) => s.id === shapeId)
    if (!shape?.groupId) return [shapeId]

    const group = groupsRef.current.find((g) => g.id === shape.groupId)
    return group ? group.shapeIds : [shapeId]
  }, [])

  const snapToGridValue = useCallback((value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isMountedRef.current) return

      if (e.key === "Delete" || e.key === "Backspace") {
        const currentSelectedIds = selectedShapeIdsRef.current
        if (currentSelectedIds.length > 0) {
          e.preventDefault()

          currentSelectedIds.forEach((id) => {
            const konvaShape = shapesMapRef.current.get(id)
            if (konvaShape) {
              konvaShape.destroy()
              shapesMapRef.current.delete(id)
            }
          })

          if (transformerRef.current) {
            transformerRef.current.nodes([])
          }

          if (layerRef.current) {
            layerRef.current.batchDraw()
          }

          onSelectShapeRef.current(null)
          onSelectShapeIdsRef.current([])

          const newShapes = shapesRef.current.filter((s) => !currentSelectedIds.includes(s.id))
          onShapesChangeRef.current(newShapes)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateSize = () => {
      if (!isMountedRef.current) return
      setCanvasSize({
        width: container.offsetWidth,
        height: container.offsetHeight,
      })
    }

    updateSize()
    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(container)

    return () => resizeObserver.disconnect()
  }, [])

  const handleSelectShape = useCallback(
    (shape: Shape | null) => {
      onSelectShape(shape)
    },
    [onSelectShape],
  )

  useEffect(() => {
    if (!containerRef.current) return

    isMountedRef.current = true

    const konvaContainer = document.createElement("div")
    konvaContainer.style.width = "100%"
    konvaContainer.style.height = "100%"
    containerRef.current.appendChild(konvaContainer)

    const stage = new Konva.Stage({
      container: konvaContainer,
      width: canvasSize.width,
      height: canvasSize.height,
    })

    const gridLayer = new Konva.Layer({ listening: false })
    stage.add(gridLayer)

    const bgLayer = new Konva.Layer({ listening: false })
    stage.add(bgLayer)

    const layer = new Konva.Layer()
    stage.add(layer)

    const transformer = new Konva.Transformer({
      rotateEnabled: true,
      rotationSnaps: [0, 45, 90, 135, 180, 225, 270, 315],
      rotationSnapTolerance: 5,
      borderStroke: "hsl(221.2, 83.2%, 53.3%)",
      borderStrokeWidth: 2,
      anchorStroke: "hsl(221.2, 83.2%, 53.3%)",
      anchorFill: "#ffffff",
      anchorSize: 10,
      anchorCornerRadius: 2,
      enabledAnchors: [
        "top-left",
        "top-right",
        "bottom-left",
        "bottom-right",
        "middle-left",
        "middle-right",
        "top-center",
        "bottom-center",
      ],
      boundBoxFunc: (oldBox, newBox) => {
        if (newBox.width < 20 || newBox.height < 20) {
          return oldBox
        }
        return newBox
      },
    })
    layer.add(transformer)

    stageRef.current = stage
    layerRef.current = layer
    gridLayerRef.current = gridLayer
    transformerRef.current = transformer

    stage.on("click tap", (e) => {
      if (e.target === stage) {
        transformer.nodes([])
        handleSelectShape(null)
        onSelectShapeIdsRef.current([])
      }
    })

    return () => {
      isMountedRef.current = false
      shapesMapRef.current.clear()
      groupsMapRef.current.clear()
      placementsMapRef.current.clear()

      if (stage) {
        stage.destroy()
      }

      stageRef.current = null
      layerRef.current = null
      gridLayerRef.current = null
      transformerRef.current = null

      if (konvaContainer.parentNode) {
        try {
          konvaContainer.parentNode.removeChild(konvaContainer)
        } catch (e) {
          // Ignore if already removed
        }
      }
    }
  }, [handleSelectShape])

  useEffect(() => {
    if (stageRef.current && isMountedRef.current) {
      stageRef.current.width(canvasSize.width)
      stageRef.current.height(canvasSize.height)
    }
  }, [canvasSize])

  useEffect(() => {
    const gridLayer = gridLayerRef.current
    if (!gridLayer || !isMountedRef.current) return

    // Only destroy grid lines and border rect, preserve slab image
    gridLayer.find('Line').forEach(line => line.destroy())
    gridLayer.find('Rect').forEach(rect => rect.destroy())

    const jobWidthPx = inchesToPixels(jobAreaRef.current.width)
    const jobHeightPx = inchesToPixels(jobAreaRef.current.height)

    if (showGrid) {
      const startX = 0
      const startY = 0
      const endX = jobWidthPx
      const endY = jobHeightPx

      for (let x = startX; x <= endX; x += GRID_SIZE) {
        if (x % MAJOR_GRID_SIZE !== 0) {
          gridLayer.add(
            new Konva.Line({
              points: [x, startY, x, endY],
              stroke: "hsl(240, 4%, 18%)",
              strokeWidth: 0.5,
            }),
          )
        }
      }

      for (let y = startY; y <= endY; y += GRID_SIZE) {
        if (y % MAJOR_GRID_SIZE !== 0) {
          gridLayer.add(
            new Konva.Line({
              points: [startX, y, endX, y],
              stroke: "hsl(240, 4%, 18%)",
              strokeWidth: 0.5,
            }),
          )
        }
      }

      for (let x = startX; x <= endX; x += MAJOR_GRID_SIZE) {
        gridLayer.add(
          new Konva.Line({
            points: [x, startY, x, endY],
            stroke: "hsl(240, 4%, 25%)",
            strokeWidth: 1,
          }),
        )
      }

      for (let y = startY; y <= endY; y += MAJOR_GRID_SIZE) {
        gridLayer.add(
          new Konva.Line({
            points: [startX, y, endX, y],
            stroke: "hsl(240, 4%, 25%)",
            strokeWidth: 1,
          }),
        )
      }
    }

    gridLayer.add(
      new Konva.Rect({
        x: 0,
        y: 0,
        width: inchesToPixels(jobAreaRef.current.width),
        height: inchesToPixels(jobAreaRef.current.height),
        stroke: "hsl(221.2, 83.2%, 53.3%)",
        strokeWidth: 2,
        fill: "transparent",
        dash: [10, 5],
      }),
    )

    gridLayer.batchDraw()
  }, [showGrid, jobArea])


  const isShapeDestroyed = (shape: Konva.Shape): boolean => {
    try {
      return shape.getStage() === null && shape.getParent() === null && shape.getLayer() === null
    } catch {
      return true
    }
  }

  useEffect(() => {
    const layer = layerRef.current
    const transformer = transformerRef.current
    if (!layer || !transformer || !isMountedRef.current) return

    const currentShapeIds = new Set(shapes.map((s) => s.id))
    const existingIds = new Set(shapesMapRef.current.keys())

    existingIds.forEach((id) => {
      if (!currentShapeIds.has(id)) {
        const shape = shapesMapRef.current.get(id)
        if (shape) {
          shape.destroy()
          shapesMapRef.current.delete(id)
        }
      }
    })

    const currentGroupIds = new Set(groups.map((g) => g.id))
    groupsMapRef.current.forEach((konvaGroup, groupId) => {
      if (!currentGroupIds.has(groupId)) {
        const childShapeIds: string[] = []
        konvaGroup.getChildren().forEach((child) => {
          const shapeId = child.getAttr("shapeId")
          if (shapeId) {
            childShapeIds.push(shapeId)
            child.remove()
            layer.add(child as Konva.Shape)
            ;(child as Konva.Shape).draggable(true)
            ;(child as Konva.Shape).listening(true)
            ;(child as Konva.Shape).moveToTop()
            console.log("[v0] Moved child from destroyed group to layer:", shapeId)
          }
        })
        konvaGroup.destroy()
        groupsMapRef.current.delete(groupId)
        layer.batchDraw()
      }
    })

    groups.forEach((group) => {
      if (!groupsMapRef.current.has(group.id)) {
        const konvaGroup = new Konva.Group({
          draggable: true,
        })

        konvaGroup.setAttr("groupId", group.id)

        konvaGroup.on("dragmove", () => {
          if (snapToGridRef.current) {
            konvaGroup.x(snapToGridValue(konvaGroup.x()))
            konvaGroup.y(snapToGridValue(konvaGroup.y()))
          }
        })

        konvaGroup.on("dragend", () => {
          if (!isMountedRef.current) return

          const dx = konvaGroup.x()
          const dy = konvaGroup.y()

          konvaGroup.x(0)
          konvaGroup.y(0)

          const currentShapes = shapesRef.current
          const groupShapeIds = group.shapeIds

          const newShapes = currentShapes.map((s) => {
            if (groupShapeIds.includes(s.id)) {
              let newX = s.x + dx
              let newY = s.y + dy

              if (snapToGridRef.current) {
                newX = snapToGridValue(newX)
                newY = snapToGridValue(newY)
              }

              return { ...s, x: newX, y: newY }
            }
            return s
          })

          onShapesChangeRef.current(newShapes)

          if (selectedShapeRef.current && groupShapeIds.includes(selectedShapeRef.current.id)) {
            const updatedShape = newShapes.find((s) => s.id === selectedShapeRef.current!.id)
            if (updatedShape) {
              onSelectShapeRef.current(updatedShape)
            }
          }
        })

        konvaGroup.on("transformend", () => {
          if (!isMountedRef.current) return

          const shapeTransforms: Map<
            string,
            { x: number; y: number; width: number; height: number; rotation: number }
          > = new Map()

          const currentShapes = shapesRef.current
          const groupShapeIds = group.shapeIds

          groupShapeIds.forEach((shapeId) => {
            const konvaShape = shapesMapRef.current.get(shapeId)
            const shapeData = currentShapes.find((s) => s.id === shapeId)
            if (!konvaShape || !shapeData) return

            const absTransform = konvaShape.getAbsoluteTransform()
            const absPos = konvaShape.getAbsolutePosition()

            const groupScaleX = konvaGroup.scaleX()
            const groupScaleY = konvaGroup.scaleY()
            const groupRotation = konvaGroup.rotation()

            let newWidth = shapeData.width * groupScaleX
            let newHeight = shapeData.height * groupScaleY
            let newRotation = shapeData.rotation + groupRotation

            while (newRotation < 0) newRotation += 360
            while (newRotation >= 360) newRotation -= 360

            let newX: number
            let newY: number

            if (shapeData.type === "circle" || shapeData.type === "triangle") {
              newX = absPos.x - newWidth / 2
              newY = absPos.y - newHeight / 2
            } else {
              newX = absPos.x
              newY = absPos.y
            }

            if (snapToGridRef.current) {
              newX = snapToGridValue(newX)
              newY = snapToGridValue(newY)
              newWidth = Math.max(snapToGridValue(newWidth), GRID_SIZE)
              newHeight = Math.max(snapToGridValue(newHeight), GRID_SIZE)
            }

            shapeTransforms.set(shapeId, {
              x: newX,
              y: newY,
              width: newWidth,
              height: newHeight,
              rotation: newRotation,
            })
          })

          konvaGroup.scaleX(1)
          konvaGroup.scaleY(1)
          konvaGroup.rotation(0)
          konvaGroup.x(0)
          konvaGroup.y(0)

          const newShapes = currentShapes.map((s) => {
            const transform = shapeTransforms.get(s.id)
            if (transform) {
              return {
                ...s,
                x: transform.x,
                y: transform.y,
                width: transform.width,
                height: transform.height,
                rotation: transform.rotation,
              }
            }
            return s
          })

          onShapesChangeRef.current(newShapes)

          if (selectedShapeRef.current && groupShapeIds.includes(selectedShapeRef.current.id)) {
            const updatedShape = newShapes.find((s) => s.id === selectedShapeRef.current!.id)
            if (updatedShape) {
              onSelectShapeRef.current(updatedShape)
            }
          }
        })

        konvaGroup.on("click tap", (e) => {
          const evt = e.evt as MouseEvent
          const isShiftClick = evt.shiftKey

          const firstShapeId = group.shapeIds[0]
          const firstShape = shapesRef.current.find((s) => s.id === firstShapeId)

          if (isShiftClick) {
            const currentSelection = selectedShapeIdsRef.current
            const isAlreadySelected = group.shapeIds.every((id) => currentSelection.includes(id))

            let newSelection: string[]
            if (isAlreadySelected) {
              newSelection = currentSelection.filter((id) => !group.shapeIds.includes(id))
            } else {
              newSelection = [...new Set([...currentSelection, ...group.shapeIds])]
            }

            onSelectShapeIdsRef.current(newSelection)

            if (newSelection.length > 0 && group.shapeIds.some((id) => newSelection.includes(id))) {
              transformer.nodes([konvaGroup])
            } else {
              transformer.nodes([])
            }
          } else {
            if (firstShape) {
              onSelectShapeRef.current(firstShape)
            }
            onSelectShapeIdsRef.current(group.shapeIds)
            transformer.nodes([konvaGroup])
          }
        })

        layer.add(konvaGroup)
        konvaGroup.moveToBottom()
        groupsMapRef.current.set(group.id, konvaGroup)
      }
    })

    shapes.forEach((shapeData) => {
      const isGrouped = !!shapeData.groupId
      let konvaShape = shapesMapRef.current.get(shapeData.id)

      if (konvaShape && isShapeDestroyed(konvaShape)) {
        console.log("[v0] Shape was destroyed, recreating:", shapeData.id)
        shapesMapRef.current.delete(shapeData.id)
        konvaShape = undefined
      }

      if (!konvaShape) {
        if (shapeData.type === "rectangle") {
          konvaShape = new Konva.Rect({
            cornerRadius: 4,
          })
        } else if (shapeData.type === "circle") {
          konvaShape = new Konva.Ellipse({})
        } else if (shapeData.type === "triangle") {
          konvaShape = new Konva.RegularPolygon({
            sides: 3,
          })
        }

        if (konvaShape) {
          konvaShape.setAttr("id", shapeData.id)
          konvaShape.draggable(!isGrouped)
          const shapeId = shapeData.id

          konvaShape.on("click tap", (e) => {
            console.log("[v0] Click on shape:", shapeId)
            const currentShape = shapesRef.current.find((s) => s.id === shapeId)
            if (!currentShape) return

            if (currentShape.groupId) {
              return
            }

            const evt = e.evt as MouseEvent
            const isShiftClick = evt.shiftKey

            if (isShiftClick) {
              const currentSelection = selectedShapeIdsRef.current
              const isAlreadySelected = currentSelection.includes(shapeId)

              let newSelection: string[]
              if (isAlreadySelected) {
                newSelection = currentSelection.filter((id) => id !== shapeId)
              } else {
                newSelection = [...currentSelection, shapeId]
              }

              onSelectShapeIdsRef.current(newSelection)

              const nodes = newSelection
                .map((id) => shapesMapRef.current.get(id))
                .filter((node): node is Konva.Shape => node !== undefined)
              transformerRef.current?.nodes(nodes)
            } else {
              onSelectShapeRef.current(currentShape)
              onSelectShapeIdsRef.current([shapeId])
              transformerRef.current?.nodes([konvaShape])
            }
          })

          konvaShape.on("dragmove", () => {
            if (!snapToGridRef.current) return
            const node = konvaShape!
            node.x(snapToGridValue(node.x()))
            node.y(snapToGridValue(node.y()))
          })

          konvaShape.on("dragend", () => {
            if (!isMountedRef.current) return
            const node = konvaShape!
            const currentShapes = shapesRef.current
            const currentShapeData = currentShapes.find((s) => s.id === shapeId)

            if (currentShapeData?.groupId) return

            let newX = node.x()
            let newY = node.y()

            if (snapToGridRef.current) {
              newX = snapToGridValue(newX)
              newY = snapToGridValue(newY)
              node.x(newX)
              node.y(newY)
            }

            if (currentShapeData?.type === "circle" || currentShapeData?.type === "triangle") {
              newX = node.x() - currentShapeData.width / 2
              newY = node.y() - currentShapeData.height / 2
            }

            const newShapes = currentShapes.map((s) => (s.id === shapeId ? { ...s, x: newX, y: newY } : s))
            onShapesChangeRef.current(newShapes)

            if (selectedShapeRef.current?.id === shapeId) {
              const updatedShape = newShapes.find((s) => s.id === shapeId)
              if (updatedShape) {
                onSelectShapeRef.current(updatedShape)
              }
            }
          })

          konvaShape.on("transformend", () => {
            if (!isMountedRef.current) return
            const node = konvaShape!
            const scaleX = node.scaleX()
            const scaleY = node.scaleY()
            const currentShapes = shapesRef.current
            const currentShapeData = currentShapes.find((s) => s.id === shapeId)

            if (currentShapeData?.groupId) return

            node.scaleX(1)
            node.scaleY(1)

            let newX = node.x()
            let newY = node.y()
            let newWidth: number
            let newHeight: number

            if (currentShapeData?.type === "circle") {
              const ellipse = node as Konva.Ellipse
              newWidth = ellipse.radiusX() * 2 * scaleX
              newHeight = ellipse.radiusY() * 2 * scaleY
              newX = node.x() - newWidth / 2
              newY = node.y() - newHeight / 2
            } else if (currentShapeData?.type === "triangle") {
              const polygon = node as Konva.RegularPolygon
              newWidth = polygon.radius() * 2 * scaleX
              newHeight = polygon.radius() * 2 * scaleY
              newX = node.x() - newWidth / 2
              newY = node.y() - newHeight / 2
            } else {
              newWidth = node.width() * scaleX
              newHeight = node.height() * scaleY
            }

            if (snapToGridRef.current) {
              newX = snapToGridValue(newX)
              newY = snapToGridValue(newY)
              newWidth = snapToGridValue(newWidth)
              newHeight = snapToGridValue(newHeight)
              newWidth = Math.max(newWidth, GRID_SIZE)
              newHeight = Math.max(newHeight, GRID_SIZE)
            }

            const newShapes = currentShapes.map((s) =>
              s.id === shapeId
                ? {
                    ...s,
                    x: newX,
                    y: newY,
                    width: newWidth,
                    height: newHeight,
                    rotation: node.rotation(),
                  }
                : s,
            )
            onShapesChangeRef.current(newShapes)

            if (selectedShapeRef.current?.id === shapeId) {
              const updatedShape = newShapes.find((s) => s.id === shapeId)
              if (updatedShape) {
                onSelectShapeRef.current(updatedShape)
              }
            }
          })

          shapesMapRef.current.set(shapeData.id, konvaShape)
        }
      }

      if (konvaShape) {
        konvaShape.draggable(!isGrouped)
        konvaShape.listening(true)

        console.log(
          "[v0] Shape update:",
          shapeData.id,
          "isGrouped:",
          isGrouped,
          "parent:",
          konvaShape.parent?.className,
        )

        if (isGrouped && shapeData.groupId) {
          const konvaGroup = groupsMapRef.current.get(shapeData.groupId)
          if (konvaGroup && konvaShape.parent !== konvaGroup) {
            konvaShape.remove()
            konvaGroup.add(konvaShape)
            console.log("[v0] Moved shape to group:", shapeData.id)
          }
        } else {
          const wasInGroup = konvaShape.parent?.className === "Group"
          if (konvaShape.parent !== layer) {
            console.log("[v0] Moving shape to layer:", shapeData.id, "current parent:", konvaShape.parent?.className)
            konvaShape.remove()
            layer.add(konvaShape)
            konvaShape.moveToTop()
            console.log(
              "[v0] Shape moved to layer, new parent:",
              konvaShape.parent?.className,
              "listening:",
              konvaShape.listening(),
            )
          }

          if (wasInGroup) {
            const shapeId = shapeData.id
            konvaShape.off("click tap")
            konvaShape.on("click tap", (e) => {
              console.log("[v0] Click on ungrouped shape:", shapeId)
              const currentShape = shapesRef.current.find((s) => s.id === shapeId)
              if (!currentShape) return

              if (currentShape.groupId) {
                return
              }

              const evt = e.evt as MouseEvent
              const isShiftClick = evt.shiftKey

              if (isShiftClick) {
                const currentSelection = selectedShapeIdsRef.current
                const isAlreadySelected = currentSelection.includes(shapeId)

                let newSelection: string[]
                if (isAlreadySelected) {
                  newSelection = currentSelection.filter((id) => id !== shapeId)
                } else {
                  newSelection = [...currentSelection, shapeId]
                }

                onSelectShapeIdsRef.current(newSelection)

                const nodes = newSelection
                  .map((id) => shapesMapRef.current.get(id))
                  .filter((node): node is Konva.Shape => node !== undefined)
                transformerRef.current?.nodes(nodes)
              } else {
                onSelectShapeRef.current(currentShape)
                onSelectShapeIdsRef.current([shapeId])
                transformerRef.current?.nodes([konvaShape])
              }
            })
          }
        }

        // Check if shape has a placement on a slab (for texture preview in Job tab)
        const placementInfo = !isSlabTab ? shapePlacementMapRef.current?.get(shapeData.id) : null
        const slabImage = placementInfo ? slabImagesRef.current.get(placementInfo.slab.id) : null
        
        // Calculate fill pattern attributes if we have a slab image
        let fillAttrs: Record<string, unknown> = { fill: shapeData.fill }
        if (slabImage && placementInfo) {
          const slabWidthPx = inchesToPixels(placementInfo.slab.dimensions.width)
          const slabHeightPx = inchesToPixels(placementInfo.slab.dimensions.height)
          const scaleX = slabWidthPx / slabImage.width
          const scaleY = slabHeightPx / slabImage.height
          
          fillAttrs = {
            fill: undefined,
            fillPatternImage: slabImage,
            fillPatternScale: { x: scaleX, y: scaleY },
            fillPatternOffset: { 
              x: placementInfo.placement.x / scaleX, 
              y: placementInfo.placement.y / scaleY 
            },
            fillPatternRotation: -placementInfo.placement.rotation,
            fillPatternRepeat: 'repeat',
          }
        }

        if (shapeData.type === "rectangle") {
          konvaShape.setAttrs({
            x: shapeData.x,
            y: shapeData.y,
            width: shapeData.width,
            height: shapeData.height,
            ...fillAttrs,
            stroke: shapeData.stroke,
            strokeWidth: shapeData.strokeWidth,
            rotation: shapeData.rotation,
          })
        } else if (shapeData.type === "circle") {
          konvaShape.setAttrs({
            x: shapeData.x + shapeData.width / 2,
            y: shapeData.y + shapeData.height / 2,
            radiusX: shapeData.width / 2,
            radiusY: shapeData.height / 2,
            ...fillAttrs,
            stroke: shapeData.stroke,
            strokeWidth: shapeData.strokeWidth,
            rotation: shapeData.rotation,
          })
        } else if (shapeData.type === "triangle") {
          const radius = Math.min(shapeData.width, shapeData.height) / 2
          konvaShape.setAttrs({
            x: shapeData.x + shapeData.width / 2,
            y: shapeData.y + shapeData.height / 2,
            radius: radius,
            ...fillAttrs,
            stroke: shapeData.stroke,
            strokeWidth: shapeData.strokeWidth,
            rotation: shapeData.rotation,
          })
        }
      }
    })

    layer.batchDraw()
  }, [shapes, groups, snapToGridValue, getGroupShapeIds, isSlabTab, loadedSlabImages])

  useEffect(() => {
    const transformer = transformerRef.current
    if (!transformer || !isMountedRef.current) return

    if (selectedPlacementId) {
      const konvaGroup = placementsMapRef.current.get(selectedPlacementId)
      if (konvaGroup) {
        transformer.enabledAnchors([])
        transformer.rotateEnabled(true)
        transformer.nodes([konvaGroup])
      }
    } else {
      transformer.enabledAnchors([
        "top-left",
        "top-right",
        "bottom-left",
        "bottom-right",
        "middle-left",
        "middle-right",
        "top-center",
        "bottom-center",
      ])
      transformer.nodes([])
    }

    layerRef.current?.batchDraw()
  }, [selectedPlacementId])

  useEffect(() => {
    onCanvasSizeChange(canvasSize)
  }, [canvasSize, onCanvasSizeChange])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    stage.scale({ x: zoom, y: zoom })
    stage.position(stagePosition)
    stage.batchDraw()
  }, [zoom, stagePosition])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault()

      const oldScale = stage.scaleX()
      const pointer = stage.getPointerPosition()
      if (!pointer) return

      const mousePointTo = {
        x: (pointer.x - stage.x()) / oldScale,
        y: (pointer.y - stage.y()) / oldScale,
      }

      const direction = e.evt.deltaY > 0 ? -1 : 1
      const scaleBy = 1.1
      let newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy

      newScale = Math.max(0.1, Math.min(5, newScale))

      const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      }

      onZoomChange(newScale)
      onStagePositionChange(newPos)
    }

    stage.on("wheel", handleWheel)

    return () => {
      stage.off("wheel", handleWheel)
    }
  }, [onZoomChange, onStagePositionChange])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "=")) {
        e.preventDefault()
        onZoomChange(Math.min(zoomRef.current * 1.25, 5))
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault()
        onZoomChange(Math.max(zoomRef.current / 1.25, 0.1))
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault()
        const event = new CustomEvent("fitToScreen")
        window.dispatchEvent(event)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [onZoomChange])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    let isPanning = false
    let lastPos = { x: 0, y: 0 }

    const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.evt.button === 1) {
        isPanning = true
        lastPos = { x: e.evt.clientX, y: e.evt.clientY }
        stage.container().style.cursor = "grabbing"
      }
    }

    const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (!isPanning) return

      const dx = e.evt.clientX - lastPos.x
      const dy = e.evt.clientY - lastPos.y
      lastPos = { x: e.evt.clientX, y: e.evt.clientY }

      const newPos = {
        x: stage.x() + dx,
        y: stage.y() + dy,
      }

      onStagePositionChange(newPos)
    }

    const handleMouseUp = () => {
      if (isPanning) {
        isPanning = false
        stage.container().style.cursor = "default"
      }
    }

    stage.on("mousedown", handleMouseDown)
    stage.on("mousemove", handleMouseMove)
    stage.on("mouseup", handleMouseUp)
    stage.on("mouseleave", handleMouseUp)

    return () => {
      stage.off("mousedown", handleMouseDown)
      stage.off("mousemove", handleMouseMove)
      stage.off("mouseup", handleMouseUp)
      stage.off("mouseleave", handleMouseUp)
    }
  }, [onStagePositionChange])

  useEffect(() => {
    if (!isSlabTab || !containerRef.current || !stageRef.current) return

    const container = containerRef.current

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.dataTransfer!.dropEffect = "copy"
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()

      try {
        const shapeData = JSON.parse(e.dataTransfer!.getData("application/json")) as Shape
        const stage = stageRef.current
        if (!stage) return

        // Get drop position relative to stage
        const containerRect = container.getBoundingClientRect()
        const x = (e.clientX - containerRect.left - stagePositionRef.current.x) / zoomRef.current
        const y = (e.clientY - containerRect.top - stagePositionRef.current.y) / zoomRef.current

        // Check if shape is already placed
        const existingPlacement = placementsRef.current.find((p) => p.shapeId === shapeData.id)
        if (existingPlacement) return

        // Create new placement
        const newPlacement: SlabPlacement = {
          id: `placement-${Date.now()}`,
          shapeId: shapeData.id,
          x: x - shapeData.width / 2, // Center on drop point
          y: y - shapeData.height / 2,
          rotation: 0,
        }

        onPlacementsChangeRef.current?.([...placementsRef.current, newPlacement])
      } catch {
        // Invalid drop data
      }
    }

    container.addEventListener("dragover", handleDragOver)
    container.addEventListener("drop", handleDrop)

    return () => {
      container.removeEventListener("dragover", handleDragOver)
      container.removeEventListener("drop", handleDrop)
    }
  }, [isSlabTab])

  useEffect(() => {
    if (!isSlabTab || !layerRef.current || !transformerRef.current) return

    const layer = layerRef.current
    const transformer = transformerRef.current
    const currentPlacements = placements
    const currentPlacementIds = new Set(currentPlacements.map((p) => p.id))
    const existingIds = new Set(placementsMapRef.current.keys())

    // Remove placements that no longer exist
    existingIds.forEach((id) => {
      if (!currentPlacementIds.has(id)) {
        const group = placementsMapRef.current.get(id)
        if (group) {
          group.destroy()
          placementsMapRef.current.delete(id)
        }
      }
    })

    // Add or update placements
    currentPlacements.forEach((placement) => {
      const jobShape = jobShapes.find((s) => s.id === placement.shapeId)
      if (!jobShape) return

      let konvaGroup = placementsMapRef.current.get(placement.id)

      if (!konvaGroup) {
        // Create new placement group
        konvaGroup = new Konva.Group({
          x: placement.x,
          y: placement.y,
          rotation: placement.rotation,
          draggable: true,
        })

        // Create shape based on type
        let konvaShape: Konva.Shape
        const outlineStroke = "#0ea5e9" // Bright blue for visibility
        const outlineStrokeWidth = 3

        if (jobShape.type === "rectangle") {
          konvaShape = new Konva.Rect({
            width: jobShape.width,
            height: jobShape.height,
            fill: "transparent",
            stroke: outlineStroke,
            strokeWidth: outlineStrokeWidth,
          })
        } else if (jobShape.type === "circle") {
          konvaShape = new Konva.Ellipse({
            radiusX: jobShape.width / 2,
            radiusY: jobShape.height / 2,
            offsetX: -jobShape.width / 2,
            offsetY: -jobShape.height / 2,
            fill: "transparent",
            stroke: outlineStroke,
            strokeWidth: outlineStrokeWidth,
          })
        } else {
          // Triangle
          konvaShape = new Konva.Line({
            points: [jobShape.width / 2, 0, jobShape.width, jobShape.height, 0, jobShape.height],
            fill: "transparent",
            stroke: outlineStroke,
            strokeWidth: outlineStrokeWidth,
            closed: true,
          })
        }

        konvaGroup.add(konvaShape)

        // Add click handler
        konvaGroup.on("click tap", () => {
          onSelectPlacementRef.current?.(placement.id)
          transformer.nodes([konvaGroup!])
          layer.batchDraw()
        })

        // Add drag handlers
        konvaGroup.on("dragmove", () => {
          if (snapToGridRef.current) {
            const pos = konvaGroup!.position()
            konvaGroup!.position({
              x: Math.round(pos.x / GRID_SIZE) * GRID_SIZE,
              y: Math.round(pos.y / GRID_SIZE) * GRID_SIZE,
            })
          }
        })

        konvaGroup.on("dragend", () => {
          const pos = konvaGroup!.position()
          const updatedPlacements = placementsRef.current.map((p) =>
            p.id === placement.id ? { ...p, x: pos.x, y: pos.y } : p,
          )
          onPlacementsChangeRef.current?.(updatedPlacements)
        })

        konvaGroup.on("transformend", () => {
          const pos = konvaGroup!.position()
          const rotation = konvaGroup!.rotation()
          const updatedPlacements = placementsRef.current.map((p) =>
            p.id === placement.id ? { ...p, x: pos.x, y: pos.y, rotation } : p,
          )
          onPlacementsChangeRef.current?.(updatedPlacements)
          // Reset scale (we only allow rotation, not resize)
          konvaGroup!.scaleX(1)
          konvaGroup!.scaleY(1)
        })

        layer.add(konvaGroup)
        placementsMapRef.current.set(placement.id, konvaGroup)
      } else {
        // Update existing placement position/rotation
        konvaGroup.position({ x: placement.x, y: placement.y })
        konvaGroup.rotation(placement.rotation)
      }
    })

    layer.batchDraw()
  }, [isSlabTab, placements, jobShapes])

  useEffect(() => {
    if (!isSlabTab || !transformerRef.current || !layerRef.current) return

    const transformer = transformerRef.current

    if (selectedPlacementId) {
      const konvaGroup = placementsMapRef.current.get(selectedPlacementId)
      if (konvaGroup) {
        // Configure transformer for rotation only (no resize)
        transformer.enabledAnchors([])
        transformer.rotateEnabled(true)
        transformer.nodes([konvaGroup])
      }
    } else {
      transformer.nodes([])
    }

    layerRef.current.batchDraw()
  }, [isSlabTab, selectedPlacementId])

  useEffect(() => {
    if (!isSlabTab || !gridLayerRef.current || !tab.slab) return

    const gridLayer = gridLayerRef.current

    // Remove existing slab image
    const existingImage = gridLayer.findOne(".slab-image")
    if (existingImage) {
      existingImage.destroy()
    }

    // Load and add slab image
    const imageObj = new Image()
    imageObj.crossOrigin = "anonymous"
    imageObj.onload = () => {
      if (!gridLayerRef.current) return

      const slabImage = new Konva.Image({
        name: "slab-image",
        image: imageObj,
        x: 0,
        y: 0,
        width: inchesToPixels(tab.slab!.dimensions.width),
        height: inchesToPixels(tab.slab!.dimensions.height),
        opacity: 0.8,
      })

      gridLayer.add(slabImage)
      slabImage.moveToBottom()
      gridLayer.batchDraw()
    }
    imageObj.src = tab.slab.image
  }, [isSlabTab, tab.slab])

  useEffect(() => {
    if (!isSlabTab || !stageRef.current) return

    const stage = stageRef.current

    const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target === stage || e.target.getLayer() === gridLayerRef.current) {
        onSelectPlacementRef.current?.(null)
        transformerRef.current?.nodes([])
        layerRef.current?.batchDraw()
      }
    }

    stage.on("click", handleStageClick)

    return () => {
      stage.off("click", handleStageClick)
    }
  }, [isSlabTab])

  useEffect(() => {
    if (isSlabTab) return // Only cleanup when NOT on slab tab

    // Remove slab image from grid layer
    if (gridLayerRef.current) {
      const existingImage = gridLayerRef.current.findOne(".slab-image")
      if (existingImage) {
        existingImage.destroy()
        gridLayerRef.current.batchDraw()
      }
    }
  }, [isSlabTab, tab.id])

  useEffect(() => {
    if (isSlabTab) return // Only cleanup when NOT on slab tab

    // Remove all placement groups
    if (placementsMapRef.current.size > 0) {
      placementsMapRef.current.forEach((group) => {
        group.destroy()
      })
      placementsMapRef.current.clear()

      if (layerRef.current) {
        layerRef.current.batchDraw()
      }
    }

    // Clear transformer
    if (transformerRef.current) {
      transformerRef.current.nodes([])
    }
  }, [isSlabTab, tab.id])

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-muted/30 overflow-hidden relative"
      style={{ cursor: isSlabTab && draggingShape ? "copy" : "default" }}
    >
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-3 text-xs text-muted-foreground pointer-events-none">
        <span>
          {tab.type === "slab" && tab.slab
            ? `${tab.slab.dimensions.width}" × ${tab.slab.dimensions.height}"`
            : "Job Layout"}
        </span>
        <span>•</span>
        <span>
          {isSlabTab ? placements.length : shapes.length} {isSlabTab ? "placed" : "shapes"}
        </span>
        {selectedShapeIds.length > 1 && (
          <>
            <span>•</span>
            <span>{selectedShapeIds.length} selected</span>
          </>
        )}
      </div>

      {!isSlabTab && shapes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">No shapes yet</p>
            <p className="text-xs mt-1">Use the toolbar to add shapes</p>
          </div>
        </div>
      )}

      {isSlabTab && placements.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">No shapes placed on this slab</p>
            <p className="text-xs mt-1">Drag shapes from the Job Shapes panel on the right</p>
          </div>
        </div>
      )}

      {selectedPlacementData && (
        <CutShapePreview
          slab={selectedPlacementData.slab}
          placement={selectedPlacementData.placement}
          shape={selectedPlacementData.shape}
        />
      )}
    </div>
  )
}
