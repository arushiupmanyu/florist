"use client"

import type React from "react"

import { useRef, useCallback } from "react"
import type { FlowerSticker } from "@/types/bouquet"
import StickerElement from "./sticker-element"

interface CanvasProps {
  stickers: FlowerSticker[]
  selectedSticker: string | null
  onSelectSticker: (id: string | null) => void
  onUpdateSticker: (id: string, updates: Partial<FlowerSticker>) => void
  onDeleteSticker: (id: string) => void
  onBringToFront: (id: string) => void
  onSendToBack: (id: string) => void
}

export default function Canvas({
  stickers,
  selectedSticker,
  onSelectSticker,
  onUpdateSticker,
  onDeleteSticker,
  onBringToFront,
  onSendToBack,
}: CanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === canvasRef.current) {
        onSelectSticker(null)
      }
    },
    [onSelectSticker],
  )

  return (
    <div
      ref={canvasRef}
      className="w-full h-full relative bg-white overflow-hidden"
      onClick={handleCanvasClick}
    >
      {/* Stickers - rendered first so they appear behind the vase */}
      {stickers
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((sticker) => (
          <StickerElement
            key={sticker.id}
            sticker={sticker}
            isSelected={selectedSticker === sticker.id}
            onSelect={() => onSelectSticker(sticker.id)}
            onUpdate={(updates) => onUpdateSticker(sticker.id, updates)}
            onDelete={() => onDeleteSticker(sticker.id)}
            onBringToFront={() => onBringToFront(sticker.id)}
            onSendToBack={() => onSendToBack(sticker.id)}
          />
        ))}

      <div className="absolute inset-0 flex items-end justify-center pb-12 z-50 pointer-events-none">
        <img src="/images/vase.png" alt="Vase" className="w-48 h-72 object-contain opacity-90" />
      </div>

      {/* Instructions */}
      {stickers.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
          <div className="text-center text-gray-400">
            <p className="text-sm font-medium mb-1">Create Your Bouquet</p>
            <p className="text-xs">Select flowers from the panel</p>
          </div>
        </div>
      )}
    </div>
  )
}
