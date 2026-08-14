export type Breakpoint = {
  label: string
  width: number
  height: number
  title: string
}

export const BREAKPOINTS: Breakpoint[] = [
  { label: 'Mobile S', width: 320, height: 568, title: 'iPhone SE (1st gen) — 320 × 568' },
  { label: 'Mobile M', width: 375, height: 667, title: 'iPhone SE (3rd gen) — 375 × 667' },
  { label: 'Mobile L', width: 430, height: 932, title: 'iPhone 15 Pro Max — 430 × 932' },
  { label: 'Tablet', width: 768, height: 1024, title: 'iPad — 768 × 1024' },
  { label: 'Tablet L', width: 1024, height: 768, title: 'iPad landscape — 1024 × 768' },
  { label: 'Laptop', width: 1280, height: 720, title: 'Small laptop — 1280 × 720' },
  { label: 'Desktop', width: 1440, height: 900, title: 'Desktop — 1440 × 900' },
  { label: 'Full HD', width: 1920, height: 1080, title: 'Full HD — 1920 × 1080' },
]

export const ZOOM_LEVELS = [0.25, 0.5, 0.75, 1]
