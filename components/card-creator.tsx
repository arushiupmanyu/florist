"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Copy, Download } from "lucide-react"

interface CardCreatorProps {
  bouquetImage: string
  onBack: () => void
}

export default function CardCreator({ bouquetImage, onBack }: CardCreatorProps) {
  const [message, setMessage] = useState("")
  const [copied, setCopied] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleCopyCard = async () => {
    if (!cardRef.current) return

    try {
      // Temporarily hide elements we don't want in the export
      const cardElement = cardRef.current
      const messageHeading = cardElement.querySelector('h2') as HTMLElement
      const instructionText = cardElement.querySelector('p.text-xs.text-gray-400') as HTMLElement
      const imageContainer = cardElement.querySelector('.bg-gray-50') as HTMLElement
      const textarea = cardElement.querySelector('textarea') as HTMLElement
      
      // Store original styles
      const originalHeadingDisplay = messageHeading?.style.display
      const originalInstructionDisplay = instructionText?.style.display
      const originalImageBorder = imageContainer?.style.border
      const originalCardBorder = cardElement.style.border
      const originalTextareaFont = textarea?.style.fontFamily
      
      // Hide unwanted elements
      if (messageHeading) messageHeading.style.display = 'none'
      if (instructionText) instructionText.style.display = 'none'
      if (imageContainer) imageContainer.style.border = 'none'
      if (cardElement) cardElement.style.border = 'none'
      
      // Change font to serif for export
      if (textarea) {
        textarea.style.fontFamily = 'Georgia, serif'
        textarea.style.fontSize = '16px'
        textarea.style.lineHeight = '1.6'
      }
      
      // Use dom-to-image to capture the clean card with full height
      const domtoimage = (await import('dom-to-image')).default
      
      const dataURL = await domtoimage.toPng(cardElement, {
        quality: 1.0,
        bgcolor: '#ffffff',
        width: cardElement.offsetWidth,
        height: Math.max(cardElement.scrollHeight, cardElement.offsetHeight, 800),
        style: {
          'transform': 'scale(1)',
          'transform-origin': 'top left'
        }
      })
      
      // Restore original styles
      if (messageHeading) messageHeading.style.display = originalHeadingDisplay || ''
      if (instructionText) instructionText.style.display = originalInstructionDisplay || ''
      if (imageContainer) imageContainer.style.border = originalImageBorder || ''
      if (cardElement) cardElement.style.border = originalCardBorder || ''
      if (textarea) textarea.style.fontFamily = originalTextareaFont || ''
      
      // Convert data URL to blob for clipboard
      const response = await fetch(dataURL)
      const blob = await response.blob()
      
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy card:", err)
    }
  }

  const handleDownload = async () => {
    if (!cardRef.current) return

    try {
      // Temporarily hide elements we don't want in the export
      const cardElement = cardRef.current
      const messageHeading = cardElement.querySelector('h2') as HTMLElement
      const instructionText = cardElement.querySelector('p.text-xs.text-gray-400') as HTMLElement
      const imageContainer = cardElement.querySelector('.bg-gray-50') as HTMLElement
      const textarea = cardElement.querySelector('textarea') as HTMLElement
      
      // Store original styles
      const originalHeadingDisplay = messageHeading?.style.display
      const originalInstructionDisplay = instructionText?.style.display
      const originalImageBorder = imageContainer?.style.border
      const originalCardBorder = cardElement.style.border
      const originalTextareaFont = textarea?.style.fontFamily
      
      // Hide unwanted elements
      if (messageHeading) messageHeading.style.display = 'none'
      if (instructionText) instructionText.style.display = 'none'
      if (imageContainer) imageContainer.style.border = 'none'
      if (cardElement) cardElement.style.border = 'none'
      
      // Change font to serif for export
      if (textarea) {
        textarea.style.fontFamily = 'Georgia, serif'
        textarea.style.fontSize = '16px'
        textarea.style.lineHeight = '1.6'
      }
      
      // Use dom-to-image to capture the clean card with full height
      const domtoimage = (await import('dom-to-image')).default
      
      const dataURL = await domtoimage.toPng(cardElement, {
        quality: 1.0,
        bgcolor: '#ffffff',
        width: cardElement.offsetWidth,
        height: Math.max(cardElement.scrollHeight, cardElement.offsetHeight, 800),
        style: {
          'transform': 'scale(1)',
          'transform-origin': 'top left'
        }
      })
      
      // Restore original styles
      if (messageHeading) messageHeading.style.display = originalHeadingDisplay || ''
      if (instructionText) instructionText.style.display = originalInstructionDisplay || ''
      if (imageContainer) imageContainer.style.border = originalImageBorder || ''
      if (cardElement) cardElement.style.border = originalCardBorder || ''
      if (textarea) textarea.style.fontFamily = originalTextareaFont || ''
      
      // Download
      const link = document.createElement("a")
      link.download = "bouquet-card.png"
      link.href = dataURL
      link.click()
    } catch (err) {
      console.error("Failed to download card:", err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <Button onClick={onBack} variant="ghost" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-xl font-medium text-gray-900 tracking-wide">Create Card</h1>
          <div className="flex gap-3">
            <Button
              onClick={handleCopyCard}
              className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
              variant="outline"
            >
              <Copy className="w-4 h-4" />
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button onClick={handleDownload} className="flex items-center gap-2 bg-black text-white hover:bg-gray-800">
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>

        {/* Card Preview */}
        <Card className="p-20 bg-white shadow-sm" ref={cardRef}>
          <div className="flex flex-col lg:flex-row gap-24 min-h-[800px]">
            {/* Bouquet Image */}
            <div className="flex-shrink-0 lg:w-1/2">
              <div className="w-full h-full min-h-[600px] flex items-center justify-center">
                {bouquetImage && bouquetImage.startsWith('data:image') ? (
                  <img
                    src={bouquetImage}
                    alt="Your beautiful bouquet"
                    className="w-full h-full object-contain"
                    style={{ 
                      imageRendering: 'crisp-edges',
                      maxWidth: '100%',
                      maxHeight: '100%'
                    }}
                    onLoad={() => console.log("[v0] Bouquet image loaded successfully in card creator")}
                    onError={(e) => {
                      console.error("[v0] Failed to load bouquet image in card creator:", e)
                    }}
                  />
                ) : (
                  <div className="text-gray-400 text-center">
                    <p className="text-sm">Loading...</p>
                  </div>
                )}
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 lg:w-1/2">
              <div className="h-full flex flex-col">
                <h2 className="text-sm font-medium text-gray-900 tracking-wide uppercase mb-6">Message</h2>
                <div className="flex-1 flex flex-col justify-center">
                  <Textarea
                    placeholder="Write your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="flex-1 min-h-[400px] max-h-[600px] text-base border-0 focus:ring-0 resize-none bg-transparent text-left"
                    style={{ 
                      minHeight: '400px',
                      maxHeight: 'none',
                      height: 'auto',
                      fontFamily: 'Georgia, serif',
                      fontSize: '16px',
                      lineHeight: '1.8',
                      padding: '0'
                    }}
                  />
                  <p className="text-xs text-gray-400 mt-3">Add a personal message to complete your card</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Instructions */}
        <div className="mt-8 text-center text-gray-400">
          <p className="text-sm">Your bouquet is ready. Add a message and save your card.</p>
        </div>
      </div>
    </div>
  )
}
