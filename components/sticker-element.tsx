"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import type { FlowerSticker } from "@/types/bouquet"
import { RotateCw, FlipVerticalIcon as Flip, Trash2, MoveUp, MoveDown } from "lucide-react"

interface StickerElementProps {
  sticker: FlowerSticker
  isSelected: boolean
  onSelect: () => void
  onUpdate: (updates: Partial<FlowerSticker>) => void
  onDelete: () => void
  onBringToFront: () => void
  onSendToBack: () => void
}

export default function StickerElement({
  sticker,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onBringToFront,
  onSendToBack,
}: StickerElementProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const dragRef = useRef<{ startX: number; startY: number; startMouseX: number; startMouseY: number } | null>(null)
  const resizeRef = useRef<{ startWidth: number; startHeight: number; startMouseX: number; startMouseY: number } | null>(null)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      onSelect()

      setIsDragging(true)
      dragRef.current = {
        startX: sticker.x,
        startY: sticker.y,
        startMouseX: e.clientX,
        startMouseY: e.clientY,
      }

      const handleMouseMove = (e: MouseEvent) => {
        if (!dragRef.current) return

        const deltaX = e.clientX - dragRef.current.startMouseX
        const deltaY = e.clientY - dragRef.current.startMouseY

        onUpdate({
          x: dragRef.current.startX + deltaX,
          y: dragRef.current.startY + deltaY,
        })
      }

      const handleMouseUp = () => {
        setIsDragging(false)
        dragRef.current = undefined
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    },
    [sticker.x, sticker.y, onSelect, onUpdate],
  )

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()

      setIsResizing(true)
      resizeRef.current = {
        startWidth: sticker.width,
        startHeight: sticker.height,
        startMouseX: e.clientX,
        startMouseY: e.clientY,
      }

      const handleMouseMove = (e: MouseEvent) => {
        if (!resizeRef.current) return

        const deltaX = e.clientX - resizeRef.current.startMouseX
        const scale = 1 + deltaX / 100
        const newWidth = Math.max(50, resizeRef.current.startWidth * scale)
        const newHeight = Math.max(50, resizeRef.current.startHeight * scale)

        onUpdate({
          width: newWidth,
          height: newHeight,
        })
      }

      const handleMouseUp = () => {
        setIsResizing(false)
        resizeRef.current = undefined
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    },
    [sticker.width, sticker.height, onUpdate],
  )

  const handleRotate = useCallback(() => {
    onUpdate({ rotation: (sticker.rotation + 15) % 360 })
  }, [sticker.rotation, onUpdate])

  const handleFlip = useCallback(() => {
    onUpdate({ flipX: !sticker.flipX })
  }, [sticker.flipX, onUpdate])

  return (
    <div
      className={`absolute cursor-move select-none ${isSelected ? "z-50" : ""}`}
      style={{
        left: sticker.x,
        top: sticker.y,
        width: sticker.width,
        height: sticker.height,
        transform: `rotate(${sticker.rotation}deg) scaleX(${sticker.flipX ? -1 : 1})`,
        zIndex: sticker.zIndex,
      }}
      onMouseDown={handleMouseDown}
    >
      <img
        src={sticker.src || "/placeholder.svg"}
        alt="Flower sticker"
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
      />

      {/* Selection Border */}
      {isSelected && <div className="absolute inset-0 border border-gray-400 pointer-events-none" />}

      {/* Resize Handle */}
      {isSelected && (
        <div
          className="absolute -bottom-2 -right-2 w-3 h-3 bg-gray-600 border border-white rounded-full cursor-se-resize"
          onMouseDown={handleResizeMouseDown}
        />
      )}

      {/* Control Panel */}
      {isSelected && (
        <div className="absolute -top-10 left-0 flex gap-1 bg-white rounded-md shadow-sm p-1 border border-gray-200">
          <Button size="sm" variant="ghost" onClick={handleRotate} className="w-7 h-7 p-0 hover:bg-gray-50">
            <RotateCw className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={handleFlip} className="w-7 h-7 p-0 hover:bg-gray-50">
            <Flip className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onBringToFront} className="w-7 h-7 p-0 hover:bg-gray-50">
            <MoveUp className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onSendToBack} className="w-7 h-7 p-0 hover:bg-gray-50">
            <MoveDown className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={onDelete} className="w-7 h-7 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-50">
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      )}
    </div>
  )
}
