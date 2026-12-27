"use client"

import { useState, useEffect } from "react"
import { Camera } from "@/components/camera"
import { PhotoStrip } from "@/components/photo-strip"
import { FilterSelector } from "@/components/filter-selector"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { CameraOff, CameraIcon, CameraIcon as CameraLucide, Image, Trash2, Download, Share2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Confetti } from "@/components/confetti"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, SlidersHorizontal } from "lucide-react"
import { FormatStep } from "@/components/booth/format-step"
import { FilmStep } from "@/components/booth/film-step"
import { BoothTransition } from "@/components/booth/booth-transition"
import { DEFAULT_SETUP, getFilm, getFormat, getPaper, parseSetup, type BoothSetup } from "@/lib/booth-options"
import { renderStrip, type TemplateId } from "@/lib/strip-renderer"
import { SOUND_STORAGE_KEY, isSoundEnabled } from "@/lib/sound"

type BoothStep = "format" | "film" | "studio"

export default function PhotoBooth() {
  const [photos, setPhotos] = useState<string[]>([])
  const [photosLoaded, setPhotosLoaded] = useState(false)
  const [step, setStep] = useState<BoothStep>("format")
  const [isEntering, setIsEntering] = useState(false)
  const [setup, setSetup] = useState<BoothSetup>(DEFAULT_SETUP)
  const [isCameraSupported, setIsCameraSupported] = useState<boolean>(true)
  const [isCapturing, setIsCapturing] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>("camera")
  const [cameraActive, setCameraActive] = useState<boolean>(true)
  const [showConfetti, setShowConfetti] = useState<boolean>(false)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true)
  const [photoToRetake, setPhotoToRetake] = useState<number | null>(null)
  const [downloadFormat, setDownloadFormat] = useState<"jpeg" | "png">("jpeg")
  const [downloadQuality, setDownloadQuality] = useState<number>(0.9)
  const [isDownloading, setIsDownloading] = useState(false)
  const { toast } = useToast()
  const isMobile = useMediaQuery("(max-width: 640px)")
  const [isCameraInitialized, setIsCameraInitialized] = useState(false)
  const [manualCapture, setManualCapture] = useState(false)
  // True from the last shot of a new strip until it has finished printing
  const [isPrinting, setIsPrinting] = useState(false)

  const format = getFormat(setup.format)
  const paper = getPaper(setup.paper)
  const shotCount = format.shots
  const updateSetup = (change: Partial<BoothSetup>) => setSetup((prev) => ({ ...prev, ...change }))

  // Ask for the camera once the studio opens, not while the strip is being set up
  const inStudio = step === "studio"
  useEffect(() => {
    if (!inStudio) return

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsCameraSupported(false)
      setCameraActive(false)
      toast({
        title: "Camera not supported",
        description: "Your browser doesn't support camera access.",
        variant: "destructive",
      })
      return
    }

    // Check camera permission
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => {
        // This only checks permission. The Camera component opens its own stream.
        stream.getTracks().forEach((track) => track.stop())
        setIsCameraSupported(true)
        setIsCameraInitialized(true)
      })
      .catch(() => {
        setIsCameraSupported(false)
        setCameraActive(false)
        toast({
          title: "Camera access denied",
          description: "Please enable camera access to use the photo booth.",
          variant: "destructive",
        })
      })
  }, [inStudio, toast])

  // Load photos and the setup they were taken with. The booth still opens on the
  // format step, with those choices already selected.
  useEffect(() => {
    const savedPhotos = localStorage.getItem("photobooth-photos")
    const restored: string[] = savedPhotos ? JSON.parse(savedPhotos) : []
    setPhotos(restored)
    setSetup(parseSetup(localStorage.getItem("photobooth-setup")))
    setSoundEnabled(isSoundEnabled())
    setPhotosLoaded(true)
  }, [])

  // Save photos to local storage when updated, including when cleared. Skipped
  // until the saved photos are loaded, so the initial empty list can't erase them.
  useEffect(() => {
    if (photosLoaded) {
      localStorage.setItem("photobooth-photos", JSON.stringify(photos))
    }
  }, [photos, photosLoaded])

  // Save the setup, so a reload keeps the same strip length and paper
  useEffect(() => {
    if (photosLoaded) {
      localStorage.setItem("photobooth-setup", JSON.stringify(setup))
    }
  }, [setup, photosLoaded])

  // Save sound preference
  useEffect(() => {
    if (photosLoaded) {
      localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled.toString())
    }
  }, [soundEnabled, photosLoaded])

  const handleCapture = (photoData: string) => {
    if (photoToRetake !== null) {
      // Replace specific photo
      const newPhotos = [...photos]
      newPhotos[photoToRetake] = photoData
      setPhotos(newPhotos)
      setPhotoToRetake(null)
    } else {
      // Add new photo
      setPhotos((prev) => [...prev, photoData])
    }

    // Once the strip is full, show confetti and switch to the strip tab
    if (photos.length === shotCount - 1 && photoToRetake === null) {
      setTimeout(() => {
        setShowConfetti(true)
        setIsPrinting(true)
        setActiveTab("strip")
        toast({
          title: "Photo strip complete!",
          description: `All ${shotCount} photos captured. View your photo strip!`,
        })
      }, 500)
    }
  }

  const startPhotoSequence = () => {
    if (photos.length >= shotCount && photoToRetake === null) {
      // Reset if we already have a full strip and not retaking
      setPhotos([])
    }

    setIsCapturing(true)
    toast({
      title: "Get ready!",
      description: "Taking photos in sequence...",
    })
  }

  const resetPhotos = () => {
    setPhotos([])
    setActiveTab("camera")
    setPhotoToRetake(null)
    toast({
      title: "Photos cleared",
      description: "Your photo strip has been reset.",
    })
  }

  const openSetup = () => {
    setPhotoToRetake(null)
    setActiveTab("camera")
    setStep("format")
  }

  const handleRetakePhoto = (index: number) => {
    setPhotoToRetake(index)
    setActiveTab("camera")
    toast({
      title: "Retaking photo",
      description: `Retaking photo ${index + 1}. Get ready!`,
    })
  }

  const toggleCamera = () => {
    setCameraActive(!cameraActive)
    if (!cameraActive) {
      toast({
        title: "Camera activated",
        description: "Camera is now turned on.",
      })
    } else {
      toast({
        title: "Camera deactivated",
        description: "Camera is now turned off.",
      })
    }
  }

  // Enhanced download function with better error handling
  const downloadPhotoStrip = async (template: TemplateId = "classic") => {
    if (photos.length < shotCount) {
      toast({
        title: "Need more photos",
        description: `Take ${shotCount - photos.length} more ${shotCount - photos.length === 1 ? "photo" : "photos"} to complete your strip.`,
        variant: "destructive",
      })
      return
    }

    setIsDownloading(true)

    try {
      const now = new Date()
      const canvas = await renderStrip({ photos, format, paper, template, date: now })

      // Convert to high-quality JPEG
      const dataUrl = canvas.toDataURL('image/jpeg', 1.0)
      
      // Create download link
      const link = document.createElement('a')
      const timestamp = now.toISOString().split('T')[0]
      link.download = `snapbooth-${template}-${timestamp}.jpg`
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Download successful!",
        description: "Your photo strip has been saved.",
      })
    } catch (error) {
      console.error('Download error:', error)
      toast({
        title: "Download failed",
        description: "There was an error creating your photo strip. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  // Enhanced delete functionality
  const handleDelete = (index: number) => {
    const newPhotos = [...photos]
    newPhotos.splice(index, 1)
    setPhotos(newPhotos)
    localStorage.setItem("photobooth-photos", JSON.stringify(newPhotos))
    
    toast({
      title: "Photo deleted",
      description: "The selected photo has been removed.",
    })
  }

  // The format step needs to know how many photos are already on the strip
  if (!photosLoaded) {
    return <div className="min-h-[70vh]" />
  }

  // Rendered at the same place in every step, so changing step can't restart it
  const transition = isEntering && (
    <BoothTransition
      onCovered={() => {
        setStep("studio")
        window.scrollTo(0, 0)
      }}
      onDone={() => setIsEntering(false)}
    />
  )

  if (step !== "studio") {
    return (
      <div className="mx-auto max-w-5xl">
        {transition}
        <div className="py-8">
          {step === "format" ? (
            <FormatStep
              format={setup.format}
              paper={setup.paper}
              photoCount={photos.length}
              onFormatChange={(format) => updateSetup({ format })}
              onPaperChange={(paper) => updateSetup({ paper })}
              onStartFresh={() => setPhotos([])}
              onConfirm={() => setStep("film")}
            />
          ) : (
            <FilmStep
              film={setup.film}
              onFilmChange={(film) => updateSetup({ film })}
              onBack={() => setStep("format")}
              onConfirm={() => setIsEntering(true)}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl">
      {transition}
      <div className="py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold">The studio</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {format.name}: {shotCount} shots on {paper.name} paper
              <span
                className="ml-2 inline-block h-3 w-3 rounded-full align-middle ring-1 ring-black/20"
                style={{ backgroundColor: paper.color }}
                aria-hidden="true"
              />
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={openSetup} disabled={isCapturing}>
            <SlidersHorizontal className="h-4 w-4" />
            Change setup
          </Button>
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="camera" className="relative">
                <div className="flex items-center gap-2">
                  <CameraIcon className="h-4 w-4" />
                  <span>Camera</span>
                </div>
              </TabsTrigger>
              <TabsTrigger value="strip" className="relative">
                <div className="flex items-center gap-2">
                  <Image className="h-4 w-4" />
                  <span>Photos ({photos.length}/{shotCount})</span>
                </div>
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-3">
              <Switch
                id="sound-mode"
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
              />
              <Button
                variant={cameraActive ? "outline" : "destructive"}
                size="icon"
                onClick={toggleCamera}
                className="transition-all duration-200"
              >
                {cameraActive ? (
                  <CameraIcon className="h-4 w-4" />
                ) : (
                  <CameraOff className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value="camera" className="mt-0">
                <Card className="overflow-hidden border border-border shadow-lg rounded-lg">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* Camera section */}
                      <div className="lg:col-span-8">
                        <div className="relative aspect-video">
                          <Camera
                            onCapture={handleCapture}
                            filter={setup.film}
                            isCapturing={isCapturing}
                            setIsCapturing={setIsCapturing}
                            photoCount={photos.length}
                            shotCount={shotCount}
                            cameraActive={cameraActive}
                            soundEnabled={soundEnabled}
                            isRetaking={photoToRetake !== null}
                            manualCapture={manualCapture}
                          />
                        </div>
                      </div>

                      {/* Controls section */}
                      <div className="lg:col-span-4 p-6 bg-muted/60">
                        <div className="space-y-6">
                          {/* Filter and controls */}
                          <div className="space-y-4">
                            <FilterSelector currentFilter={setup.film} onChange={(film) => updateSetup({ film })} />
                            
                            <div className="flex flex-col gap-4">
                              {/* Camera controls */}
                              <div className="space-y-3">
                                <Label className="text-sm font-medium">Camera Controls</Label>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center gap-2">
                                          <Label htmlFor="sound-toggle" className="text-sm">Sound</Label>
                                          <Switch
                                            id="sound-toggle"
                                            checked={soundEnabled}
                                            onCheckedChange={setSoundEnabled}
                                          />
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        {soundEnabled ? 'Disable' : 'Enable'} sound effects
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>

                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <div className="flex items-center gap-2">
                                          <Label htmlFor="manual-capture" className="text-sm">Manual Capture</Label>
                                          <Switch
                                            id="manual-capture"
                                            checked={manualCapture}
                                            onCheckedChange={setManualCapture}
                                          />
                                        </div>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        {manualCapture ? 'Auto' : 'Manual'} capture mode
                                      </TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>

                                  <Button
                                    onClick={startPhotoSequence}
                                    disabled={isCapturing || !cameraActive}
                                    className="min-w-[120px]"
                                  >
                                    {isCapturing ? (
                                      <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Capturing...
                                      </>
                                    ) : (
                                      <>
                                        <CameraIcon className="h-4 w-4 mr-2" />
                                        {photoToRetake !== null ? "Retake Photo" : 
                                         photos.length < shotCount ? "Take Photos" : "New Strip"}
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </div>

                              {/* Capture mode */}
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-medium">Capture Mode</Label>
                                <Switch
                                  id="manual-capture"
                                  checked={manualCapture}
                                  onCheckedChange={setManualCapture}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Preview section */}
                          {photos.length > 0 && (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium">Preview ({photos.length}/{shotCount})</h3>
                                {photos.length > 0 && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={resetPhotos}
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Clear All
                                  </Button>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[...Array(shotCount)].map((_, index) => (
                                  <div key={index} className="relative aspect-[4/3] group">
                                    {photos[index] ? (
                                      <>
                                        <img
                                          src={photos[index]}
                                          alt={`Photo ${index + 1}`}
                                          className="w-full h-full object-cover rounded-md border border-border"
                                        />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center gap-2">
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleRetakePhoto(index)}
                                            className="h-8 w-8 text-white hover:text-white hover:bg-white/20"
                                          >
                                            <CameraIcon className="h-4 w-4" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(index)}
                                            className="h-8 w-8 text-red-400 hover:text-red-400 hover:bg-red-400/20"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </>
                                    ) : (
                                      <div className="w-full h-full rounded-md border-2 border-dashed border-border flex items-center justify-center">
                                        <span className="text-sm text-muted-foreground">
                                          Photo {index + 1}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="strip" className="mt-0">
                <Card className="overflow-hidden border border-border shadow-sm">
                  <CardContent className="p-6">
                    <PhotoStrip
                      photos={photos}
                      format={format}
                      paper={paper}
                      isPrinting={isPrinting}
                      onPrinted={() => setIsPrinting(false)}
                      onDownload={downloadPhotoStrip}
                      onReset={resetPhotos}
                      onRetake={handleRetakePhoto}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  )
}
