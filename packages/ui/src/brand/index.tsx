import { useEffect, useId, useState } from 'react'

import { cn } from '#astrale-ui/class-name'

import { Spinner } from '../feedback/spinner/index.js'
import { type LockupName, lockups, logoSettings } from './geometry.js'

/*
 * The Astrale logo: the symbol in its gradient and the name in `currentColor`, so the name takes the
 * text color of the surface it sits on, in every preset and in dark mode. Its geometry, its settings
 * and the generated files live in `geometry.ts`.
 *
 * The logo and the Astrale name are trademarks of Astrale. Unlike the rest of this package, they are
 * not licensed under the MIT License.
 */

type BrandProps = Omit<React.ComponentProps<'svg'>, 'children' | 'viewBox'>

interface SymbolProps extends BrandProps {
  /**
   * `brand` draws the symbol in its gradient. `mono` draws it in the text color, for a surface where
   * the gradient does not hold, such as a primary button.
   */
  tone?: 'brand' | 'mono'
}

function BrandImage({
  lockup,
  slot,
  tone = 'brand',
  className,
  ...props
}: SymbolProps & { lockup: LockupName; slot: string }) {
  const { width, height, shapes } = lockups[lockup]
  const gradient = useId()
  const colored = tone === 'brand' && lockup !== 'wordmark'
  return (
    <svg
      data-slot={slot}
      role="img"
      aria-label="Astrale"
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
      className={className}
      {...props}
    >
      {colored && (
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          {logoSettings.gradient.map((stop) => (
            <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
          ))}
        </linearGradient>
      )}
      {shapes.map((shape) => (
        <path
          key={shape.part}
          fill={colored && shape.part === 'symbol' ? `url(#${gradient})` : undefined}
          fillRule="evenodd"
          transform={shape.transform}
          d={shape.d}
        />
      ))}
    </svg>
  )
}

function AstraleMark({ className, ...props }: SymbolProps) {
  return (
    <BrandImage
      lockup="symbol"
      slot="astrale-mark"
      className={cn('size-6 shrink-0', className)}
      {...props}
    />
  )
}

function AstraleWordmark({ className, ...props }: BrandProps) {
  return (
    <BrandImage
      lockup="wordmark"
      slot="astrale-wordmark"
      className={cn('h-5 w-auto shrink-0', className)}
      {...props}
    />
  )
}

const layoutClassName = { horizontal: 'h-6 w-auto', stacked: 'h-16 w-auto' } as const

/** The symbol with the name: beside it (`horizontal`, the primary lockup) or under it (`stacked`). */
function AstraleLogo({
  layout = 'horizontal',
  className,
  ...props
}: SymbolProps & { layout?: keyof typeof layoutClassName }) {
  return (
    <BrandImage
      lockup={layout}
      slot="astrale-logo"
      data-layout={layout}
      className={cn(layoutClassName[layout], 'shrink-0', className)}
      {...props}
    />
  )
}

/** Tailwind's default animate-spin duration. */
const SPIN_DURATION_MS = 1000

/** A wait this early in the page's life is not perceived as one: the loader stays transparent. */
const LOADER_HOLD_MS = 400

/**
 * Whether a loader shows yet. The hold runs on the page clock, not per mount, so a loader that
 * replaces another past it shows at once instead of fading in again.
 */
function useLoaderShown(): boolean {
  const [shown, setShown] = useState(() => performance.now() >= LOADER_HOLD_MS)
  useEffect(() => {
    if (shown) return
    const timer = setTimeout(() => setShown(true), LOADER_HOLD_MS - performance.now())
    return () => clearTimeout(timer)
  }, [shown])
  return shown
}

/** A standard spinner. Successive loading states share the page's hold and animation phase. */
function AstraleLoader({
  label = 'Loading',
  className,
  ...props
}: Omit<React.ComponentProps<'span'>, 'children' | 'role'> & { label?: string }) {
  const [phase] = useState(() => performance.now() % SPIN_DURATION_MS)
  const shown = useLoaderShown()
  return (
    <span
      data-slot="astrale-loader"
      role="status"
      className={cn('inline-flex items-center justify-center', className)}
      {...props}
    >
      <span className={cn('inline-flex transition-opacity duration-200', !shown && 'opacity-0')}>
        <Spinner
          aria-hidden
          style={{ animationDelay: `-${Math.round(phase)}ms` }}
          className="size-8 text-muted-foreground motion-reduce:animate-none"
        />
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export { brandColors, type BrandColor } from './geometry.js'
export { AstraleLoader, AstraleLogo, AstraleMark, AstraleWordmark }
