// Constants for unit conversion
export const PIXELS_PER_INCH = 10
export const INCHES_PER_FOOT = 12
export const PIXELS_PER_FOOT = PIXELS_PER_INCH * INCHES_PER_FOOT // 120px

// Helper functions for unit conversion
export function pixelsToInches(pixels: number): number {
  return pixels / PIXELS_PER_INCH
}

export function inchesToPixels(inches: number): number {
  return inches * PIXELS_PER_INCH
}

export interface Slab {
  id: string
  name: string
  image: string
  dimensions: {
    width: number
    height: number
  }
}

export interface Shape {
  id: string
  type: "rectangle" | "triangle" | "circle"
  x: number
  y: number
  width: number
  height: number
  rotation: number
  fill: string
  stroke: string
  strokeWidth: number
  name: string
  groupId?: string // Shape can belong to a group
}

export interface ShapeGroup {
  id: string
  name: string
  shapeIds: string[]
}

export interface SlabPlacement {
  id: string
  shapeId: string // Reference to shape from Job tab
  x: number // Position on slab (in pixels)
  y: number // Position on slab (in pixels)
  rotation: number // Rotation on slab
}

export interface Tab {
  id: string
  type: "job" | "slab"
  name: string
  slab?: Slab
  shapes: Shape[]
  groups: ShapeGroup[]
  placements?: SlabPlacement[] // Add placements for slab tabs
}

export interface JobArea {
  width: number // in inches
  height: number // in inches
}

// Info about a shape's placement on a slab (used for texture preview in Job tab)
export interface ShapePlacementInfo {
  slab: Slab
  placement: SlabPlacement
  tabId: string
}
