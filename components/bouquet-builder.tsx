"use client"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import FlowerPanel from "./flower-panel"
import BouquetPanel from "./bouquet-panel"
import Canvas from "./canvas"
import type { FlowerSticker, PremadeBouquet } from "@/types/bouquet"

interface BouquetBuilderProps {
  onComplete: (bouquetImage: string) => void
}

const availableFlowers = [
  { id: "flower-1", src: "/images/flower-1.png", name: "Pink Flowers" },
  { id: "flower-2", src: "/images/flower-2.png", name: "Orange Calla Lilies" },
  { id: "flower-3", src: "/images/flower-3.png", name: "Red Rose" },
  { id: "flower-4", src: "/images/flower-4.png", name: "Blue Hydrangeas" },
  { id: "flower-5", src: "/images/flower-5.png", name: "Purple Tulips" },
  { id: "flower-6", src: "/images/flower-6.png", name: "Yellow Daisies" },
]

const premadeBouquets: PremadeBouquet[] = [
  {
    id: "bouquet-1",
    src: "/images/bouquet-red-roses.png",
    name: "Red Roses"
  },
  {
    id: "bouquet-2", 
    src: "/images/bouquet-blue-hydrangeas.png",
    name: "Blue Hydrangeas"
  },
  {
    id: "bouquet-3",
    src: "/images/bouquet-orange-callas.png", 
    name: "Orange Calla Lilies"
  },
  {
    id: "bouquet-4",
    src: "/images/bouquet-pink-flowers.png",
    name: "Pink Flowers"
  },
  {
    id: "bouquet-5",
    src: "/images/bouquet-mixed-bouquet.png",
    name: "Mixed Bouquet"
  },
  {
    id: "bouquet-6",
    src: "/images/bouquet-yellow-daisies.png",
    name: "Yellow Daisies"
  },
  {
    id: "bouquet-7",
    src: "/images/bouquet-purple-tulips.png",
    name: "Purple Tulips"
  }
]

export default function BouquetBuilder({ onComplete }: BouquetBuilderProps) {
  const [stickers, setStickers] = useState<FlowerSticker[]>([])
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const addSticker = useCallback(
    (flower: { id: string; src: string; name: string }) => {
      const newSticker: FlowerSticker = {
        id: `${flower.id}-${Date.now()}`,
        src: flower.src,
        x: 300,
        y: 200,
        width: 100,
        height: 100,
        rotation: 0,
        flipX: false,
        zIndex: stickers.length,
      }
      setStickers((prev) => [...prev, newSticker])
    },
    [stickers.length],
  )

  const updateSticker = useCallback((id: string, updates: Partial<FlowerSticker>) => {
    setStickers((prev) => prev.map((sticker) => (sticker.id === id ? { ...sticker, ...updates } : sticker)))
  }, [])

  const deleteSticker = useCallback((id: string) => {
    setStickers((prev) => prev.filter((sticker) => sticker.id !== id))
    setSelectedSticker(null)
  }, [])

  const bringToFront = useCallback(
    (id: string) => {
      const maxFlowerZ = Math.max(0, ...stickers.map((s) => s.zIndex))
      const newZIndex = Math.min(maxFlowerZ + 1, 49)
      updateSticker(id, { zIndex: newZIndex })
    },
    [stickers, updateSticker],
  )

  const sendToBack = useCallback(
    (id: string) => {
      const minFlowerZ = Math.min(0, ...stickers.map((s) => s.zIndex))
      const newZIndex = Math.max(minFlowerZ - 1, 0)
      updateSticker(id, { zIndex: newZIndex })
    },
    [stickers, updateSticker],
  )

  const handleAllDone = async () => {
    if (!canvasRef.current) return

    console.log("[v0] Starting handleAllDone with stickers:", stickers)

    try {
      // Import dom-to-image dynamically
      const domtoimage = (await import('dom-to-image')).default
      
      console.log("[v0] Capturing canvas with dom-to-image")
      
      // Capture the full canvas first, then we'll crop it
      const fullDataURL = await domtoimage.toPng(canvasRef.current, {
        quality: 1.0,
        bgcolor: '#ffffff',
        width: canvasRef.current.offsetWidth,
        height: canvasRef.current.offsetHeight,
        style: {
          'transform': 'scale(1)',
          'transform-origin': 'top left'
        }
      })
      
      // Create a canvas to crop the image
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Calculate crop bounds based on stickers
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        
        if (stickers.length > 0) {
          stickers.forEach(sticker => {
            minX = Math.min(minX, sticker.x);
            minY = Math.min(minY, sticker.y);
            maxX = Math.max(maxX, sticker.x + sticker.width);
            maxY = Math.max(maxY, sticker.y + sticker.height);
          });
          
          // Add padding around the bouquet
          const padding = 80;
          minX = Math.max(0, minX - padding);
          minY = Math.max(0, minY - padding);
          maxX = Math.min(img.width, maxX + padding);
          maxY = Math.min(img.height, maxY + padding);
        } else {
          // If no stickers, focus on the vase area (center bottom)
          minX = img.width * 0.3;
          minY = img.height * 0.4;
          maxX = img.width * 0.7;
          maxY = img.height * 0.9;
        }
        
        // Set canvas size to cropped dimensions
        const cropWidth = maxX - minX;
        const cropHeight = maxY - minY;
        canvas.width = cropWidth;
        canvas.height = cropHeight;
        
        // Draw the cropped portion
        ctx.drawImage(img, minX, minY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
        
        // Convert to data URL
        const dataURL = canvas.toDataURL('image/png');
        console.log("[v0] Canvas captured and cropped, data URL length:", dataURL.length);
        onComplete(dataURL);
      };
      img.src = fullDataURL;
      
    } catch (error) {
      console.error("[v0] Error capturing canvas:", error)
      
      // Fallback: create a simple canvas with just the vase
      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      canvas.width = 800
      canvas.height = 600

      // Set background gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, "#eff6ff")
      gradient.addColorStop(1, "#f0fdf4")
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw vase
      const vaseWidth = canvas.width * 0.33
      const vaseHeight = canvas.height * 0.5
      const vaseX = (canvas.width - vaseWidth) / 2
      const vaseY = canvas.height - vaseHeight - canvas.height * 0.08

      const vaseImg = new Image()
      vaseImg.crossOrigin = "anonymous"
      vaseImg.onload = () => {
        ctx.drawImage(vaseImg, vaseX, vaseY, vaseWidth, vaseHeight)
        const dataURL = canvas.toDataURL("image/png")
        onComplete(dataURL)
      }
      vaseImg.onerror = () => {
        const dataURL = canvas.toDataURL("image/png")
        onComplete(dataURL)
      }
      vaseImg.src = "/images/vase.png"
    }
  }

  return (
    <div className="flex h-screen min-w-0 bg-gray-50">
      {/* Left Panel - Premade Bouquets */}
      <div className="w-64 flex-shrink-0 bg-white border-r border-gray-100 overflow-y-auto">
        <BouquetPanel bouquets={premadeBouquets} onAddBouquet={addSticker} />
      </div>

      {/* Center Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 relative" ref={canvasRef}>
          <Canvas
            stickers={stickers}
            selectedSticker={selectedSticker}
            onSelectSticker={setSelectedSticker}
            onUpdateSticker={updateSticker}
            onDeleteSticker={deleteSticker}
            onBringToFront={bringToFront}
            onSendToBack={sendToBack}
          />
        </div>

        {/* Bottom Controls */}
        <div className="p-6 bg-white border-t border-gray-100">
          <div className="flex justify-center">
            <Button
              onClick={handleAllDone}
              className="bg-black hover:bg-gray-800 text-white px-12 py-3 text-sm font-medium tracking-wide transition-colors"
              disabled={stickers.length === 0}
            >
              Complete
            </Button>
          </div>
        </div>
      </div>

      {/* Right Panel - Individual Flowers */}
      <div className="w-64 flex-shrink-0 bg-white border-l border-gray-100 overflow-y-auto">
        <FlowerPanel flowers={availableFlowers} onAddFlower={addSticker} />
      </div>
    </div>
  )
}
