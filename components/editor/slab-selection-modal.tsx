"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search } from "lucide-react"
import { useState } from "react"
import type { Slab } from "@/lib/types"

interface SlabSelectionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  slabs: Slab[]
  onSelectSlab: (slab: Slab) => void
}

export function SlabSelectionModal({ open, onOpenChange, slabs, onSelectSlab }: SlabSelectionModalProps) {
  const [search, setSearch] = useState("")

  const filteredSlabs = slabs.filter((slab) => slab.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Select Slab</DialogTitle>
          <DialogDescription>Choose a stone slab to use as the canvas background</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search slabs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="flex-1 overflow-y-auto mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredSlabs.map((slab) => (
              <button
                key={slab.id}
                onClick={() => onSelectSlab(slab)}
                className="group relative overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary hover:ring-2 hover:ring-primary/20 focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={slab.image || "/placeholder.svg"}
                    alt={slab.name}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-foreground text-left">{slab.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {slab.dimensions.width}" × {slab.dimensions.height}"
                    </Badge>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {filteredSlabs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No slabs found</p>
              <p className="text-xs mt-1">Try a different search term</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
