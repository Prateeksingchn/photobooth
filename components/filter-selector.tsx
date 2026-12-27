"use client"

import { FILMS, getFilm, type FilmStock, type FilterType } from "@/lib/booth-options"
import { Button } from "@/components/ui/button"
import { readout, studioButton } from "@/components/booth/studio-styles"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Paintbrush } from "lucide-react"
import { motion } from "framer-motion"
import { useState } from "react"

interface FilterSelectorProps {
  currentFilter: FilterType
  onChange: (filter: FilterType) => void
}

export function FilterSelector({ currentFilter, onChange }: FilterSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)

  const renderItem = (film: FilmStock) => (
    <DropdownMenuItem
      key={film.value}
      onClick={() => {
        onChange(film.value)
        setIsOpen(false)
      }}
      className={`cursor-pointer rounded-none border-l-2 ${readout} ${currentFilter === film.value ? "border-primary bg-muted" : "border-transparent"}`}
    >
      <div className={`w-3 h-3 rounded-full mr-2 filter-preview filter-preview-${film.value}`} />
      {film.name}
      <span className="ml-auto text-[10px] tracking-wider text-muted-foreground">{film.label}</span>
    </DropdownMenuItem>
  )

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className={`relative h-9 w-full overflow-hidden ${studioButton} text-[10px]`}>
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }} className="absolute left-3">
            <Paintbrush className="h-4 w-4" />
          </motion.div>
          <span className="ml-6">Film: {getFilm(currentFilter).name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[260px] rounded-none">
        {FILMS.filter((film) => film.featured).map(renderItem)}
        <DropdownMenuSeparator />
        {FILMS.filter((film) => !film.featured).map(renderItem)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

