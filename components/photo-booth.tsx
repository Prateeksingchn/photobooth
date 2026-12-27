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
import { ViewfinderHud } from "@/components/booth/viewfinder-hud"
import { readout, studioButton, studioSwitch, studioTab, studioTabsList } from "@/components/booth/studio-styles"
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
    return <div className="min-h-[80vh]" />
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
      <div className="container py-6">
        {transition}
        <div className="mx-auto max-w-5xl py-8">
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

  const film = getFilm(setup.film)
  const twoDigits = (n: number) => String(n).padStart(2, "0")
  // The frame about to be exposed. It stays on the last one once the strip is full.
  const frame = twoDigits(photoToRetake !== null ? photoToRetake + 1 : Math.min(photos.length + 1, shotCount))
  const frameTotal = twoDigits(shotCount)

  return (
    <div className="studio px-4 pb-16 pt-10 sm:px-8">
      {transition}
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl font-bold text-white md:text-6xl">The Studio</h1>
            <p className={`mt-3 text-muted-foreground ${readout}`}>
              {format.name} / {paper.name} paper
              <span
                className="ml-2 inline-block h-3 w-3 align-middle ring-1 ring-white/40"
                style={{ backgroundColor: paper.color }}
                aria-hidden="true"
              />
            </p>
          </div>
          <Button
            variant="outline"
            onClick={openSetup}
            disabled={isCapturing}
            className={`h-10 ${studioButton}`}
          >
            <SlidersHorizontal />
            Change setup
          </Button>
        </div>

        <div className={`mb-8 mt-6 flex items-center gap-4 ${readout}`}>
          <p>Get ready for {shotCount} snaps</p>
          <span className="flex-1 border-b-2 border-dotted border-white/25" aria-hidden="true" />
          <p className="text-primary">{film.iso}</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <TabsList className={`grid w-full max-w-md grid-cols-2 ${studioTabsList}`}>
              <TabsTrigger value="camera" className={studioTab}>
                <CameraIcon />
                Camera
              </TabsTrigger>
              <TabsTrigger value="strip" className={studioTab}>
                <Image />
                Photos ({photos.length}/{shotCount})
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-3">
              <Label htmlFor="sound-mode" className={readout}>Sound</Label>
              <Switch
                id="sound-mode"
                checked={soundEnabled}
                onCheckedChange={setSoundEnabled}
                className={studioSwitch}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={toggleCamera}
                aria-label={cameraActive ? "Turn camera off" : "Turn camera on"}
                className={`ml-2 size-10 rounded-none ${cameraActive ? "" : "border-primary text-primary hover:text-primary"}`}
              >
                {cameraActive ? <CameraIcon /> : <CameraOff />}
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
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                  {/* Camera section */}
                  <div className="min-w-0 border bg-card lg:col-span-8">
                    <div className={`flex items-center gap-3 px-4 py-3 text-[10px] sm:text-xs ${readout}`}>
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      <span>Optical viewfinder</span>
                      <span className="ml-auto h-3 w-px bg-white/25" aria-hidden="true" />
                      <span className="whitespace-nowrap">Exp {frame}/{frameTotal}</span>
                    </div>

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
                      <ViewfinderHud filmName={film.name} />
                    </div>

                    <Button
                      onClick={startPhotoSequence}
                      disabled={isCapturing || !cameraActive}
                      className={`h-16 w-full justify-between border-y bg-black/60 px-5 text-sm text-white hover:bg-white/10 ${isCapturing ? "disabled:opacity-100" : ""} ${studioButton}`}
                    >
                      <span className="text-sm">
                        {isCapturing
                          ? "Capturing..."
                          : photoToRetake !== null
                            ? "Retake Photo"
                            : photos.length < shotCount
                              ? "Wind & Shoot"
                              : "New Strip"}
                      </span>
                      <span
                        className="flex size-8 items-center justify-center rounded-full border border-white/40"
                        aria-hidden="true"
                      >
                        <span className={`size-4 rounded-full bg-primary ${isCapturing ? "motion-safe:animate-pulse" : ""}`} />
                      </span>
                    </Button>

                    <div className={`flex items-center justify-between gap-4 px-4 py-3 text-muted-foreground ${readout}`}>
                      <span>Tint: <span className="text-foreground">{film.name}</span></span>
                      <span className="whitespace-nowrap text-foreground" data-testid="frame-count">{frame} / {frameTotal}</span>
                    </div>
                  </div>

                  {/* Controls section */}
                  <div className="space-y-6 border bg-card p-5 lg:col-span-4">
                    <FilterSelector currentFilter={setup.film} onChange={(film) => updateSetup({ film })} />

                    <div>
                      <h2 className={`border-b pb-3 text-muted-foreground ${readout}`}>Camera Controls</h2>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center justify-between border-b py-3">
                              <Label htmlFor="sound-toggle" className={readout}>Sound</Label>
                              <Switch
                                id="sound-toggle"
                                checked={soundEnabled}
                                onCheckedChange={setSoundEnabled}
                                className={studioSwitch}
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
                            <div className="flex items-center justify-between border-b py-3">
                              <Label htmlFor="manual-capture" className={readout}>Manual Capture</Label>
                              <Switch
                                id="manual-capture"
                                checked={manualCapture}
                                onCheckedChange={setManualCapture}
                                className={studioSwitch}
                              />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            {manualCapture ? 'Auto' : 'Manual'} capture mode
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>

                      {/* Capture mode */}
                      <div className="flex items-center justify-between border-b py-3">
                        <Label htmlFor="capture-mode" className={readout}>Capture Mode</Label>
                        <span className="flex items-center gap-3">
                          <span
                            className={`${readout} ${manualCapture ? "text-primary" : "text-muted-foreground"}`}
                            aria-hidden="true"
                          >
                            {manualCapture ? "Manual" : "Auto"}
                          </span>
                          <Switch
                            id="capture-mode"
                            checked={manualCapture}
                            onCheckedChange={setManualCapture}
                            className={studioSwitch}
                          />
                        </span>
                      </div>
                    </div>

                    {/* Preview section */}
                    {photos.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className={readout}>Preview ({photos.length}/{shotCount})</h2>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetPhotos}
                            className={`text-primary hover:bg-primary/10 hover:text-primary ${studioButton}`}
                          >
                            <Trash2 />
                            Clear All
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
                          {[...Array(shotCount)].map((_, index) => (
                            <div key={index} className="group relative aspect-[4/3]">
                              {photos[index] ? (
                                <>
                                  <img
                                    src={photos[index]}
                                    alt={`Photo ${index + 1}`}
                                    className={`h-full w-full border object-cover ${photoToRetake === index ? "border-primary" : ""}`}
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleRetakePhoto(index)}
                                      aria-label={`Retake photo ${index + 1}`}
                                      className="h-8 w-8 rounded-none text-white hover:bg-white/20 hover:text-white"
                                    >
                                      <CameraIcon />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleDelete(index)}
                                      aria-label={`Delete photo ${index + 1}`}
                                      className="h-8 w-8 rounded-none text-primary hover:bg-primary/20 hover:text-primary"
                                    >
                                      <Trash2 />
                                    </Button>
                                  </div>
                                </>
                              ) : (
                                <div className="flex h-full w-full items-center justify-center border border-dashed border-input">
                                  <span className={`text-muted-foreground ${readout}`}>{twoDigits(index + 1)}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="strip" className="mt-0">
                <div className="border bg-card p-4 sm:p-6">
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
                </div>
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  )
}
