"use client"

import { useState } from "react"
import BouquetBuilder from "@/components/bouquet-builder"
import CardCreator from "@/components/card-creator"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<"builder" | "card">("builder")
  const [finalBouquet, setFinalBouquet] = useState<string | null>(null)

  const handleBouquetComplete = (bouquetImage: string) => {
    console.log("[v0] Main page received bouquet image, length:", bouquetImage.length)
    console.log("[v0] Image data preview:", bouquetImage.substring(0, 100) + "...")
    setFinalBouquet(bouquetImage)
    setCurrentPage("card")
  }

  const handleBackToBuilder = () => {
    setCurrentPage("builder")
    setFinalBouquet(null)
  }

  return (
    <main className="min-h-screen bg-white">
      {currentPage === "builder" ? (
        <BouquetBuilder onComplete={handleBouquetComplete} />
      ) : (
        <CardCreator 
          bouquetImage={finalBouquet!} 
          onBack={handleBackToBuilder} 
        />
      )}
    </main>
  )
}
