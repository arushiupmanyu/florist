"use client"

import { Card } from "@/components/ui/card"

interface Flower {
  id: string
  src: string
  name: string
}

interface FlowerPanelProps {
  flowers: Flower[]
  onAddFlower: (flower: Flower) => void
}

export default function FlowerPanel({ flowers, onAddFlower }: FlowerPanelProps) {
  return (
    <div className="p-6">
      <h2 className="text-sm font-medium mb-6 text-gray-900 tracking-wide uppercase">Flowers</h2>
      <div className="grid grid-cols-2 gap-4">
        {flowers.map((flower) => (
          <Card
            key={flower.id}
            className="p-4 cursor-pointer hover:shadow-sm transition-all duration-200 border border-gray-100 hover:border-gray-200 bg-white"
            onClick={() => onAddFlower(flower)}
          >
            <div className="aspect-square mb-3">
              <img src={flower.src || "/placeholder.svg"} alt={flower.name} className="w-full h-full object-contain" />
            </div>
            <p className="text-xs text-center text-gray-500 font-medium">{flower.name}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">Select flowers to add to your arrangement</p>
      </div>
    </div>
  )
}
