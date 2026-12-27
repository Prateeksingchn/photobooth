"use client"

import { useState, useEffect, useRef, type CSSProperties } from "react"
import { Camera } from "@/components/camera"
import { PhotoStrip } from "@/components/photo-strip"
import { FilterSelector } from "@/components/filter-selector"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { CameraOff, CameraIcon, Image, Trash2, SlidersHorizontal } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { FormatStep } from "@/components/booth/format-step"
import { FilmStep } from "@/components/booth/film-step"
import { BoothTransition } from "@/components/booth/booth-transition"
import { PrintView } from "@/components/booth/print-view"
import { POST_SHOT_MS } from "@/components/booth/shot-prompts"
import { ViewfinderHud } from "@/components/booth/viewfinder-hud"
import { readout, studioButton, studioSwitch, studioTab, studioTabsList } from "@/components/booth/studio-styles"
import { DEFAULT_SETUP, getFilm, getFormat, getPaper, parseSetup, type BoothSetup } from "@/lib/booth-options"
import { SOUND_STORAGE_KEY, isSoundEnabled } from "@/lib/sound"

type BoothStep = "format" | "film" | "studio" | "print"

const PHOTOS_STORAGE_KEY = "photobooth-photos"
const SETUP_STORAGE_KEY = "photobooth-setup"

// A smaller readout, for text at the edges of the studio
const edgeLabel = "font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"

export default function PhotoBooth() {
  const [visit, setVisit] = useState(0)

  // A new key remounts the booth, so no state can survive starting over
  const startOver = () => {
    localStorage.removeItem(PHOTOS_STORAGE_KEY)
    localStorage.removeItem(SETUP_STORAGE_KEY)
    setVisit((n) => n + 1)
  }

  return <BoothVisit key={visit} onStartOver={startOver} />
}

function BoothVisit({ onStartOver }: { onStartOver: () => void }) {
  const [photos, setPhotos] = useState<string[]>([])
  const [photosLoaded, setPhotosLoaded] = useState(false)
  const [step, setStep] = useState<BoothStep>("format")
  // Closes over the wizard, then stays at the edges of the studio
  const [showCurtain, setShowCurtain] = useState(false)
  const [setup, setSetup] = useState<BoothSetup>(DEFAULT_SETUP)
  const [isCameraSupported, setIsCameraSupported] = useState<boolean>(true)
  const [isCapturing, setIsCapturing] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>("camera")
  const [cameraActive, setCameraActive] = useState<boolean>(true)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true)
  const [photoToRetake, setPhotoToRetake] = useState<number | null>(null)
  const { toast } = useToast()
  const [isCameraInitialized, setIsCameraInitialized] = useState(false)
  const [manualCapture, setManualCapture] = useState(false)
  const completionTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(completionTimer.current), [])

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
    const savedPhotos = localStorage.getItem(PHOTOS_STORAGE_KEY)
    const restored: string[] = savedPhotos ? JSON.parse(savedPhotos) : []
    setPhotos(restored)
    setSetup(parseSetup(localStorage.getItem(SETUP_STORAGE_KEY)))
    setSoundEnabled(isSoundEnabled())
    setPhotosLoaded(true)
  }, [])

  // Save photos to local storage when updated, including when cleared. Skipped
  // until the saved photos are loaded, so the initial empty list can't erase them.
  useEffect(() => {
    if (photosLoaded) {
      localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(photos))
    }
  }, [photos, photosLoaded])

  // Save the setup, so a reload keeps the same strip length and paper
  useEffect(() => {
    if (photosLoaded) {
      localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(setup))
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

    // Once the strip is full, go straight to the print view. A timed sequence says
    // its closing prompt first, the manual shutter has none.
    const photoTotal = photoToRetake !== null ? photos.length : photos.length + 1
    if (photoTotal >= shotCount) {
      completionTimer.current = setTimeout(() => setStep("print"), isCapturing ? POST_SHOT_MS + 100 : 500)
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
    clearTimeout(completionTimer.current)
    setPhotos([])
    setActiveTab("camera")
    setPhotoToRetake(null)
    toast({
      title: "Photos cleared",
      description: "Your photo strip has been reset.",
    })
  }

  const openSetup = () => {
    clearTimeout(completionTimer.current)
    setShowCurtain(false)
    setPhotoToRetake(null)
    setActiveTab("camera")
    setStep("format")
  }

  const handleRetakePhoto = (index: number) => {
    clearTimeout(completionTimer.current)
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

  // Enhanced delete functionality
  const handleDelete = (index: number) => {
    clearTimeout(completionTimer.current)
    const newPhotos = [...photos]
    newPhotos.splice(index, 1)
    setPhotos(newPhotos)
    localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(newPhotos))
    
    toast({
      title: "Photo deleted",
      description: "The selected photo has been removed.",
    })
  }

  // The format step needs to know how many photos are already on the strip
  if (!photosLoaded) {
    return <div className="format-page min-h-[80vh]" />
  }

  // Rendered at the same place in every step, so changing step can't restart it
  const curtain = showCurtain && (
    <BoothTransition
      onCovered={() => {
        // A strip that was full before a reload only needs printing
        setStep(photos.length >= shotCount ? "print" : "studio")
        window.scrollTo(0, 0)
      }}
    />
  )


  if (step === "format" || step === "film") {
    return (
      <div className={`container ${step === "format" ? "format-page" : ""}`}>
        {curtain}
        <div className="mx-auto max-w-6xl pb-4 pt-6 md:pt-10">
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
              onConfirm={() => setShowCurtain(true)}
            />
          )}
        </div>
      </div>
    )
  }

  if (step === "print") {
    return (
      <div className="min-h-[80vh] px-4 pb-16 pt-10 md:pt-16 sm:px-[calc(4vw+1.5rem)]">
        {curtain}
        <PrintView
          photos={photos}
          format={format}
          paper={paper}
          // The curtains belong to the dark studio. The loader still covers them here.
          onDeveloped={() => setShowCurtain(false)}
          onStartOver={onStartOver}
        />
      </div>
    )
  }

  const film = getFilm(setup.film)
  const twoDigits = (n: number) => String(n).padStart(2, "0")
  // The frame about to be exposed. It stays on the last one once the strip is full.
  const frame = twoDigits(photoToRetake !== null ? photoToRetake + 1 : Math.min(photos.length + 1, shotCount))
  const frameTotal = twoDigits(shotCount)

  // Never wider than 40rem, and narrower on short screens to keep the shutter in view
  const stageWidth = { "--stage-width": "clamp(30rem, calc((100svh - 24.75rem) * 16 / 9), 40rem)" } as CSSProperties

  return (
    <div className="studio min-h-[calc(100svh-4rem-1px)] px-4 pb-12 pt-10 md:pt-16 sm:px-[calc(4vw+1.5rem)]" style={stageWidth}>
      {curtain}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mx-auto w-full max-w-[110rem]">
        <div className="mb-4 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:grid-cols-[1fr_auto_1fr]">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">The Studio</h1>
            <p className={`mt-1 ${edgeLabel}`}>
              {format.name} / {paper.name} paper
              <span
                className="ml-2 inline-block h-3 w-3 align-middle ring-1 ring-white/40"
                style={{ backgroundColor: paper.color }}
                aria-hidden="true"
              />
            </p>
          </div>
          <TabsList className={`col-span-2 row-start-2 grid w-full grid-cols-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 ${studioTabsList}`}>
            <TabsTrigger value="camera" className={studioTab}>
              <CameraIcon />
              Camera
            </TabsTrigger>
            <TabsTrigger value="strip" className={studioTab}>
              <Image />
              Photos ({photos.length}/{shotCount})
            </TabsTrigger>
          </TabsList>
          <Button
            variant="outline"
            onClick={openSetup}
            disabled={isCapturing}
            className={`h-10 justify-self-end lg:col-start-3 ${studioButton}`}
          >
            <SlidersHorizontal />
            Change setup
          </Button>
        </div>

        <div className={`mx-auto mb-4 flex w-full max-w-[var(--stage-width)] items-center gap-4 ${readout}`}>
          <p>Get ready for {shotCount} snaps</p>
          <span className="flex-1 border-b-2 border-dotted border-white/25" aria-hidden="true" />
          <p className="text-primary">{film.iso}</p>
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
              {/* Equal side columns keep the viewfinder in the center. Narrower screens stack them under it. */}
              <div className="mx-auto grid max-w-[var(--stage-width)] items-start gap-6 xl:max-w-none xl:grid-cols-[minmax(11.5rem,1fr)_minmax(0,var(--stage-width))_minmax(11.5rem,1fr)]">
                {/* Camera section */}
                <div className="min-w-0 border bg-card xl:col-start-2 xl:row-start-1">
                  <div className={`flex items-center gap-3 px-4 py-2.5 text-[10px] sm:text-xs ${readout}`}>
                    <span className={`h-2 w-2 shrink-0 rounded-full bg-primary ${isCapturing ? "motion-safe:animate-pulse" : ""}`} aria-hidden="true" />
                    <span data-testid="booth-status">{isCapturing ? "Exposing" : "Optical viewfinder"}</span>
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
                    className={`h-14 w-full justify-between border-y bg-black/60 px-5 text-sm text-white hover:bg-white/10 ${isCapturing ? "disabled:opacity-100" : ""} ${studioButton}`}
                  >
                    <span className="text-sm">
                      {isCapturing
                        ? "Winding..."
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

                  <div className={`flex items-center justify-between gap-4 px-4 py-2.5 text-muted-foreground ${readout}`}>
                    <span>Tint: <span className="text-foreground">{film.name}</span></span>
                    <span className="whitespace-nowrap text-foreground" data-testid="frame-count">{frame} / {frameTotal}</span>
                  </div>
                </div>

                {/* Camera settings, tucked into the right edge */}
                <div
                  className="flex flex-wrap items-center gap-x-5 gap-y-3 xl:col-start-3 xl:row-start-1 xl:w-[11.5rem] xl:flex-col xl:items-stretch xl:justify-self-end"
                  data-testid="studio-controls"
                >
                  <div className="w-full sm:w-auto xl:w-full">
                    <FilterSelector currentFilter={setup.film} onChange={(film) => updateSetup({ film })} />
                  </div>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-between gap-3">
                          <Label htmlFor="sound-toggle" className={edgeLabel}>Sound</Label>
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

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-between gap-3">
                          <Label htmlFor="manual-capture" className={edgeLabel}>
                            <span className="sr-only">Manual capture</span>
                            <span aria-hidden="true">
                              Mode: <span className={manualCapture ? "text-primary" : "text-foreground"}>{manualCapture ? "Manual" : "Auto"}</span>
                            </span>
                          </Label>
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

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleCamera}
                    aria-label={cameraActive ? "Turn camera off" : "Turn camera on"}
                    className={`ml-auto size-9 rounded-none ${cameraActive ? "" : "border-primary text-primary hover:text-primary"}`}
                  >
                    {cameraActive ? <CameraIcon /> : <CameraOff />}
                  </Button>
                </div>

                {/* Photos so far, down the left edge */}
                {photos.length > 0 && (
                  <div className="space-y-3 xl:col-start-1 xl:row-start-1">
                    <div className="flex items-center justify-between xl:w-28 xl:flex-col xl:items-start xl:gap-1">
                      <h2 className={edgeLabel}>Preview ({photos.length}/{shotCount})</h2>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetPhotos}
                        className={`text-primary hover:bg-primary/10 hover:text-primary xl:-ml-2.5 ${studioButton} text-[10px]`}
                      >
                        <Trash2 />
                        Clear All
                      </Button>
                    </div>

                    <div className="grid grid-cols-4 gap-2 xl:w-28 xl:grid-cols-1">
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
            </TabsContent>

            <TabsContent value="strip" className="mt-0">
              <div className="border bg-card p-4 sm:p-6">
                <PhotoStrip photos={photos} shotCount={shotCount} onReset={resetPhotos} onRetake={handleRetakePhoto} />
              </div>
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </div>
  )
}
