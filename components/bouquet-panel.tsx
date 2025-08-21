"use client"

import { Card } from "@/components/ui/card"
import type { PremadeBouquet } from "@/types/bouquet"

interface BouquetPanelProps {
  bouquets: PremadeBouquet[]
  onAddBouquet: (bouquet: any) => void
}

export default function BouquetPanel({ bouquets, onAddBouquet }: BouquetPanelProps) {
  return (
    <div className="p-6">
      <h2 className="text-sm font-medium mb-6 text-gray-900 tracking-wide uppercase">Collections</h2>

      {bouquets.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-300 mb-3 text-2xl">—</div>
          <p className="text-xs text-gray-400">No collections available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {bouquets.map((bouquet) => (
            <Card
              key={bouquet.id}
              className="p-4 cursor-pointer hover:shadow-sm transition-all duration-200 border border-gray-100 hover:border-gray-200 bg-white"
              onClick={() => onAddBouquet(bouquet)}
            >
              <div className="aspect-[4/3] mb-3 bg-gray-50 rounded-md flex items-center justify-center">
                <img
                  src={bouquet.src || "/placeholder.svg"}
                  alt={bouquet.name}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div className="hidden text-gray-400 text-xs text-center">
                  <p>{bouquet.name}</p>
                  <p className="mt-1">Image not found</p>
                </div>
              </div>
              <p className="text-xs text-center text-gray-500 font-medium">{bouquet.name}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
