"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  FileDown,
  Settings,
  HelpCircle,
  Layers,
  Grid,
  EyeOff,
  Magnet,
  ZoomIn,
  ZoomOut,
  Maximize,
  Ruler,
} from "lucide-react"
import type { JobArea } from "@/lib/types"

interface EditorHeaderProps {
  onAddSlab: () => void
  onOpenJobSettings: () => void
  showGrid: boolean
  onToggleGrid: () => void
  snapToGrid: boolean
  onToggleSnapToGrid: () => void
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onFitToScreen: () => void
  jobArea: JobArea
}

export function EditorHeader({
  onAddSlab,
  onOpenJobSettings,
  showGrid,
  onToggleGrid,
  snapToGrid,
  onToggleSnapToGrid,
  zoom,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
  jobArea,
}: EditorHeaderProps) {
  const jobWidthFeet = Math.floor(jobArea.width / 12)
  const jobWidthInches = jobArea.width % 12
  const jobHeightFeet = Math.floor(jobArea.height / 12)
  const jobHeightInches = jobArea.height % 12

  return (
    <header className="flex h-10 shrink-0 items-center justify-between border-b border-border bg-card px-3">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold text-foreground">StoneEditor</span>
        </div>

        <nav className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                File
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem>
                <FileDown className="mr-2 h-4 w-4" />
                New Job
              </DropdownMenuItem>
              <DropdownMenuItem>Open Job</DropdownMenuItem>
              <DropdownMenuItem>Save Job</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onOpenJobSettings}>
                <Ruler className="mr-2 h-4 w-4" />
                Job Area Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Export PDF</DropdownMenuItem>
              <DropdownMenuItem>Export DXF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* ... existing code for Slabs dropdown ... */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                Slabs
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={onAddSlab}>
                <Plus className="mr-2 h-4 w-4" />
                Add Slab
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Manage Inventory</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={onZoomIn}>
                <ZoomIn className="mr-2 h-4 w-4" />
                Zoom In
                <span className="ml-auto text-xs text-muted-foreground">Ctrl++</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onZoomOut}>
                <ZoomOut className="mr-2 h-4 w-4" />
                Zoom Out
                <span className="ml-auto text-xs text-muted-foreground">Ctrl+-</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onFitToScreen}>
                <Maximize className="mr-2 h-4 w-4" />
                Fit to Screen
                <span className="ml-auto text-xs text-muted-foreground">Ctrl+0</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onToggleGrid}>
                {showGrid ? (
                  <>
                    <EyeOff className="mr-2 h-4 w-4" />
                    Hide Grid
                  </>
                ) : (
                  <>
                    <Grid className="mr-2 h-4 w-4" />
                    Show Grid
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onToggleSnapToGrid}>
                <Magnet className={`mr-2 h-4 w-4 ${snapToGrid ? "text-primary" : ""}`} />
                {snapToGrid ? "Disable Snap to Grid" : "Snap to Grid"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Ruler className="h-3.5 w-3.5" />
          <span>
            {jobWidthFeet}'{jobWidthInches > 0 ? ` ${jobWidthInches}"` : ""} x {jobHeightFeet}'
            {jobHeightInches > 0 ? ` ${jobHeightInches}"` : ""}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Settings className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </header>
  )
}
