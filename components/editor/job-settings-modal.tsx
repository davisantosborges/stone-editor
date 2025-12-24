"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { JobArea } from "@/lib/types"

interface JobSettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobArea: JobArea
  jobName: string
  onSave: (jobArea: JobArea, jobName: string) => void
}

export function JobSettingsModal({ open, onOpenChange, jobArea, jobName, onSave }: JobSettingsModalProps) {
  const [name, setName] = useState(jobName)
  const [width, setWidth] = useState(jobArea.width.toString())
  const [height, setHeight] = useState(jobArea.height.toString())

  useEffect(() => {
    if (open) {
      setName(jobName)
      setWidth(jobArea.width.toString())
      setHeight(jobArea.height.toString())
    }
  }, [open, jobArea, jobName])

  const handleSave = () => {
    const newWidth = Number.parseFloat(width) || 120
    const newHeight = Number.parseFloat(height) || 72
    onSave(
      {
        width: Math.max(12, Math.min(600, newWidth)),
        height: Math.max(12, Math.min(600, newHeight)),
      },
      name.trim() || "Job",
    )
    onOpenChange(false)
  }

  const widthFeet = Math.floor((Number.parseFloat(width) || 0) / 12)
  const widthInches = ((Number.parseFloat(width) || 0) % 12).toFixed(0)
  const heightFeet = Math.floor((Number.parseFloat(height) || 0) / 12)
  const heightInches = ((Number.parseFloat(height) || 0) % 12).toFixed(0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Job Settings</DialogTitle>
          <DialogDescription>Configure the job name and workspace dimensions.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Job Name</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter job name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="width">Width (inches)</Label>
            <Input
              id="width"
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="120"
              min={12}
              max={600}
            />
            <p className="text-xs text-muted-foreground">
              {widthFeet}' {widthInches}" ({Number.parseFloat(width) || 0} inches)
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="height">Height (inches)</Label>
            <Input
              id="height"
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="72"
              min={12}
              max={600}
            />
            <p className="text-xs text-muted-foreground">
              {heightFeet}' {heightInches}" ({Number.parseFloat(height) || 0} inches)
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/50 p-3">
            <p className="text-sm font-medium">Common Sizes</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWidth("120")
                  setHeight("72")
                }}
              >
                10' x 6'
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWidth("144")
                  setHeight("96")
                }}
              >
                12' x 8'
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWidth("96")
                  setHeight("48")
                }}
              >
                8' x 4'
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setWidth("60")
                  setHeight("36")
                }}
              >
                5' x 3'
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
