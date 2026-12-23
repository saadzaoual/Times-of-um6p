import { useEffect, useRef, useState, type CSSProperties, type SVGProps } from 'react'
import { LIGHT_STOPS, RIBBON_STOPS } from './Media'

/** The five numerals of the rankings (Top 5, Most read), drawn from Playfair Display Bold (open licence), 1000 units to the em.
    They are drawings, like the logos: the only font the site loads is Poppins. */
const NUMERALS = [
  'M282 -528V-97Q282 -53 298 -37Q315 -21 354 -21V0Q334 -1 296 -2Q257 -4 216 -4Q165 -4 118 -2Q70 -1 44 0V-21Q89 -21 114 -38Q138 -54 138 -103V-347Q138 -395 130 -418Q122 -441 100 -448Q78 -455 40 -455V-477Q126 -479 182 -490Q239 -501 282 -528Z',
  'M275 -531Q352 -531 397 -498Q442 -465 442 -404Q442 -365 422 -333Q403 -301 371 -272Q339 -244 302 -219Q266 -194 232 -170Q198 -145 174 -119H390Q431 -119 442 -129Q453 -139 457 -164H478Q478 -97 479 -60Q480 -23 482 5Q473 3 449 2Q425 1 394 0Q363 0 333 0H42V-19Q70 -49 111 -85Q152 -121 192 -165Q231 -209 258 -260Q285 -312 285 -371Q285 -425 261 -449Q237 -473 192 -473Q149 -473 116 -454Q84 -434 58 -396L41 -406Q61 -440 92 -468Q122 -497 167 -514Q212 -531 275 -531Z',
  'M246 -531Q295 -531 334 -518Q373 -504 395 -478Q417 -453 417 -416Q417 -378 392 -345Q368 -312 322 -288Q277 -263 214 -251Q282 -254 336 -237Q390 -220 422 -186Q453 -151 453 -99Q453 -53 428 -14Q404 25 361 56Q318 86 264 108Q209 129 149 140Q89 151 29 151V131Q76 130 124 114Q173 99 214 70Q254 42 279 0Q304 -43 304 -98Q304 -157 276 -195Q248 -233 199 -237Q184 -230 172 -226Q160 -221 148 -221Q139 -221 134 -224Q129 -227 129 -235Q129 -247 139 -252Q149 -257 161 -257Q169 -257 178 -256Q186 -254 196 -253Q239 -283 256 -318Q273 -352 273 -387Q273 -432 250 -454Q226 -475 184 -475Q145 -475 111 -456Q77 -436 54 -397L36 -406Q54 -439 81 -468Q108 -496 148 -514Q188 -531 246 -531Z',
  'M381 -531 385 -505 73 -105 87 -139H405Q446 -139 457 -149Q468 -159 472 -184H493Q493 -124 494 -90Q495 -57 497 -31Q490 -33 471 -34Q452 -34 426 -35Q400 -36 374 -36Q347 -36 324 -36H8V-57ZM397 -531V141H281V-390L381 -531Z',
  'M385 -555Q385 -489 386 -452Q387 -416 389 -387Q381 -389 358 -390Q336 -391 307 -392Q278 -392 250 -392H96L80 -221Q104 -238 142 -250Q179 -261 231 -261Q298 -261 341 -240Q384 -219 405 -183Q426 -147 426 -103Q426 -45 392 1Q357 47 299 80Q241 113 171 130Q101 148 30 148V130Q76 130 120 115Q165 100 200 71Q235 42 256 0Q277 -42 277 -97Q277 -159 248 -193Q219 -227 162 -227Q133 -227 112 -220Q92 -212 72 -198L58 -207L90 -520Q101 -518 116 -517Q130 -516 144 -516H309Q338 -516 350 -525Q361 -534 364 -555Z',
]

/** A numeral bent from a glass tube that carries the ribbon gradient. The gradient starts outside the
    figure, so its darkest red never falls on the thin line, where it would vanish on black.
    A spark runs round it when it comes into view, one numeral after the other. */
export default function Numeral({ rank }: { rank: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLit(e.isIntersecting), { threshold: 0.6 })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  const d = NUMERALS[rank - 1]
  const at = { gradientUnits: 'userSpaceOnUse' as const }
  return (
    <svg ref={ref} className={`rank-num ${lit ? 'is-lit' : ''}`} viewBox="0 -570 540 730" style={{ '--wait': `${rank * 0.16}s` } as CSSProperties} aria-hidden="true">
      <defs>
        <linearGradient id={`rank-ribbon-${rank}`} {...at} x1="-178" y1="-613" x2="598" y2="-251">
          {RIBBON_STOPS}
        </linearGradient>
        <linearGradient id={`rank-light-${rank}`} {...at} x1="20" y1="-540" x2="440" y2="60">
          {LIGHT_STOPS}
        </linearGradient>
      </defs>
      <path className="tube tube-body" d={d} stroke={`url(#rank-ribbon-${rank})`} />
      <path className="tube tube-light" d={d} stroke={`url(#rank-light-${rank})`} />
      <path className="tube tube-spark" d={d} pathLength={1} />
    </svg>
  )
}

/** Top and bottom of each numeral inside the 730-unit box, so its liquid starts and stops exactly there. */
const LEVELS = [[42, 570], [39, 575], [39, 721], [39, 711], [15, 718]]

export const numeralLevels = (rank: number) => ({ '--hi': LEVELS[rank - 1][0] / 730, '--lo': LEVELS[rank - 1][1] / 730 }) as CSSProperties

/** The same numeral, full of the ribbon gradient: the liquid that rises inside the glass in the Top 5. */
export function NumeralFill({ rank, ...rest }: { rank: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 -570 540 730" {...rest}>
      <defs>
        <linearGradient id={`rank-liquid-${rank}`} gradientUnits="userSpaceOnUse" x1="-60" y1="-600" x2="470" y2="120">
          {RIBBON_STOPS}
        </linearGradient>
      </defs>
      <path d={NUMERALS[rank - 1]} fill={`url(#rank-liquid-${rank})`} />
    </svg>
  )
}
