"use client"

import { useRef, useEffect, useState } from "react"
import Konva from "konva"
import type { Slab, Shape, SlabPlacement } from "@/lib/types"
import { pixelsToInches, inchesToPixels } from "@/lib/types"

interface CutShapePreviewProps {
  slab: Slab
  placement: SlabPlacement
  shape: Shape
}

const MAX_PREVIEW_SIZE = 180

export function CutShapePreview({ slab, placement, shape }: CutShapePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Konva.Stage | null>(null)
  const [imageLoaded, setImageLoaded] = useState(false)
  const imageRef = useRef<HTMLImageElement | null>(null)

  // Calculate preview dimensions maintaining aspect ratio
  const scale = Math.min(MAX_PREVIEW_SIZE / shape.width, MAX_PREVIEW_SIZE / shape.height)
  const previewWidth = shape.width * scale
  const previewHeight = shape.height * scale

  // Load the slab image
  useEffect(() => {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      imageRef.current = img
      setImageLoaded(true)
    }
    img.src = slab.image

    return () => {
      imageRef.current = null
      setImageLoaded(false)
    }
  }, [slab.image])

  // Create and manage the Konva stage
  useEffect(() => {
    if (!containerRef.current || !imageLoaded || !imageRef.current) return

    // Clean up existing stage
    if (stageRef.current) {
      stageRef.current.destroy()
      stageRef.current = null
    }

    // Create stage
    const stage = new Konva.Stage({
      container: containerRef.current,
      width: previewWidth,
      height: previewHeight,
    })

    const layer = new Konva.Layer()
    stage.add(layer)

    // Calculate slab dimensions in canvas pixels (same as main canvas)
    const slabWidthPx = inchesToPixels(slab.dimensions.width)
    const slabHeightPx = inchesToPixels(slab.dimensions.height)

    // Create a group for clipping and rotation
    // The group clips the view to the shape dimensions
    const group = new Konva.Group({
      x: previewWidth / 2,
      y: previewHeight / 2,
      rotation: placement.rotation,
      offsetX: previewWidth / 2,
      offsetY: previewHeight / 2,
    })

    // Apply clip function to show only the shape area
    if (shape.type === "circle") {
      group.clipFunc((ctx) => {
        ctx.ellipse(
          previewWidth / 2,
          previewHeight / 2,
          previewWidth / 2,
          previewHeight / 2,
          0,
          0,
          Math.PI * 2
        )
      })
    } else if (shape.type === "triangle") {
      group.clipFunc((ctx) => {
        ctx.beginPath()
        ctx.moveTo(previewWidth / 2, 0)
        ctx.lineTo(previewWidth, previewHeight)
        ctx.lineTo(0, previewHeight)
        ctx.closePath()
      })
    } else {
      // Rectangle - clip to rectangle bounds
      group.clipFunc((ctx) => {
        ctx.rect(0, 0, previewWidth, previewHeight)
      })
    }

    // Render the FULL slab image at the same scale as the main canvas,
    // but positioned so that the placement area is visible in the preview.
    // This ensures pixel-perfect matching with what's on the main canvas.
    const konvaImage = new Konva.Image({
      image: imageRef.current,
      // Position the image so the placement area appears at (0, 0) in the preview
      x: -placement.x * scale,
      y: -placement.y * scale,
      // Scale the entire slab image by the same factor we use for preview
      width: slabWidthPx * scale,
      height: slabHeightPx * scale,
      // Match the opacity of the main canvas slab image
      opacity: 0.8,
    })

    group.add(konvaImage)

    // Add shape outline on top
    let outline: Konva.Shape
    if (shape.type === "rectangle") {
      outline = new Konva.Rect({
        x: 0,
        y: 0,
        width: previewWidth,
        height: previewHeight,
        stroke: "#0ea5e9",
        strokeWidth: 2,
        cornerRadius: 4 * scale,
      })
    } else if (shape.type === "circle") {
      outline = new Konva.Ellipse({
        x: previewWidth / 2,
        y: previewHeight / 2,
        radiusX: previewWidth / 2 - 1,
        radiusY: previewHeight / 2 - 1,
        stroke: "#0ea5e9",
        strokeWidth: 2,
      })
    } else {
      // Triangle
      outline = new Konva.Line({
        points: [
          previewWidth / 2, 0,
          previewWidth, previewHeight,
          0, previewHeight,
        ],
        stroke: "#0ea5e9",
        strokeWidth: 2,
        closed: true,
      })
    }

    group.add(outline)
    layer.add(group)
    layer.batchDraw()

    stageRef.current = stage

    return () => {
      if (stageRef.current) {
        stageRef.current.destroy()
        stageRef.current = null
      }
    }
  }, [imageLoaded, slab, placement, shape, previewWidth, previewHeight, scale])

  return (
    <div className="absolute top-3 left-3 z-20 bg-card/95 backdrop-blur-sm rounded-lg border border-border shadow-lg overflow-hidden">
      <div className="p-2">
        <div
          ref={containerRef}
          style={{
            width: previewWidth,
            height: previewHeight,
            backgroundColor: "hsl(240, 4%, 16%)",
            borderRadius: "4px",
          }}
        />
      </div>
      <div className="px-3 pb-2 pt-1 border-t border-border/50">
        <p className="text-xs font-medium text-foreground truncate">{shape.name}</p>
        <p className="text-xs text-muted-foreground">
          {pixelsToInches(shape.width).toFixed(1)}" × {pixelsToInches(shape.height).toFixed(1)}"
        </p>
      </div>
    </div>
  )
}

