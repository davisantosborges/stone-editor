"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { X, FileText, Square } from "lucide-react"
import type { Tab } from "@/lib/types"

interface EditorTabsProps {
  tabs: Tab[]
  activeTabId: string
  onTabChange: (id: string) => void
  onCloseTab: (id: string) => void
  onRenameTab: (id: string, newName: string) => void
}

export function EditorTabs({ tabs, activeTabId, onTabChange, onCloseTab, onRenameTab }: EditorTabsProps) {
  const [editingTabId, setEditingTabId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingTabId && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editingTabId])

  const handleDoubleClick = (tab: Tab) => {
    setEditingTabId(tab.id)
    setEditingName(tab.name)
  }

  const handleSaveRename = () => {
    if (editingTabId && editingName.trim()) {
      onRenameTab(editingTabId, editingName.trim())
    }
    setEditingTabId(null)
    setEditingName("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveRename()
    } else if (e.key === "Escape") {
      setEditingTabId(null)
      setEditingName("")
    }
  }

  return (
    <div className="flex h-9 shrink-0 items-center gap-0.5 border-b border-border bg-muted/50 px-2">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={cn(
            "group flex h-7 items-center gap-1.5 rounded-t-md border border-b-0 px-3 text-xs transition-colors cursor-pointer",
            activeTabId === tab.id
              ? "border-border bg-background text-foreground"
              : "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
          onClick={() => onTabChange(tab.id)}
          onDoubleClick={() => handleDoubleClick(tab)}
        >
          {tab.type === "job" ? <FileText className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
          {editingTabId === tab.id ? (
            <Input
              ref={inputRef}
              type="text"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onBlur={handleSaveRename}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="h-5 w-24 px-1 py-0 text-xs"
            />
          ) : (
            <span className="max-w-24 truncate">{tab.name}</span>
          )}
          {tab.type !== "job" && editingTabId !== tab.id && (
            <Button
              variant="ghost"
              size="icon"
              className="h-4 w-4 opacity-0 group-hover:opacity-100 hover:bg-destructive/20"
              onClick={(e) => {
                e.stopPropagation()
                onCloseTab(tab.id)
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
      ))}
    </div>
  )
}
