export type FrameConfig = {
  mode: 'url' | 'srcdoc'
  url: string
  srcdoc: string
  allow: string
  sandboxEnabled: boolean
  sandbox: string
  credentialless: boolean
  allowFullscreen: boolean
  referrerPolicy: string
  loading: 'eager' | 'lazy'
  name: string
}

export type ViewportConfig = {
  width: number
  height: number
  fill: boolean
  zoom: number
}

export type AppConfig = { frame: FrameConfig; viewport: ViewportConfig }

export const REFERRER_POLICIES = [
  '',
  'no-referrer',
  'no-referrer-when-downgrade',
  'origin',
  'origin-when-cross-origin',
  'same-origin',
  'strict-origin',
  'strict-origin-when-cross-origin',
  'unsafe-url',
]

export const DEFAULT_FRAME: FrameConfig = {
  mode: 'url',
  url: 'https://example.com',
  srcdoc: '<h1>Hello from srcdoc</h1>',
  allow:
    'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share',
  sandboxEnabled: false,
  sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups',
  credentialless: false,
  allowFullscreen: true,
  referrerPolicy: '',
  loading: 'eager',
  name: '',
}

export const DEFAULT_VIEWPORT: ViewportConfig = { width: 1280, height: 720, fill: false, zoom: 1 }

export const DEFAULT_CONFIG: AppConfig = { frame: DEFAULT_FRAME, viewport: DEFAULT_VIEWPORT }

const STORAGE_KEY = 'iframe-tester-config'

/** Prepends https:// to bare hosts so `example.com` behaves like people expect. */
export const normalizeUrl = (raw: string): string => {
  const trimmed = raw.trim()
  if (!trimmed || /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('//')) return trimmed
  return `https://${trimmed}`
}

/**
 * Query values are escaped as little as possible, so a shared link reads as
 * `?url=https://example.com` rather than a wall of percent-escapes. Only the four characters
 * that would otherwise break parsing are escaped, and `%` goes first so decoding is lossless.
 */
const encodePart = (value: string): string =>
  value.replaceAll('%', '%25').replaceAll('&', '%26').replaceAll('#', '%23').replaceAll(' ', '%20')

const decodePart = (value: string): string =>
  value.replaceAll('%20', ' ').replaceAll('%23', '#').replaceAll('%26', '&').replaceAll('%25', '%')

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Keys that swallow the rest of the query. They are always written last, so the embedded URL can
 * keep its own `?a=1&b=2` verbatim — only `#` (which would start a fragment) and spaces are escaped.
 * srcdoc holds arbitrary HTML, where being unambiguous beats being readable.
 */
const GREEDY_CODECS: Record<string, { encode: (value: string) => string; decode: (value: string) => string }> = {
  url: {
    encode: value => value.replaceAll('#', '%23').replaceAll(' ', '%20'),
    decode: value => value.replaceAll('%23', '#'),
  },
  srcdoc: { encode: encodeURIComponent, decode: safeDecode },
}

const parseQuery = (search: string): Map<string, string> => {
  const params = new Map<string, string>()
  let rest = search.replace(/^[?#]/, '')
  while (rest) {
    const amp = rest.indexOf('&')
    const segment = amp === -1 ? rest : rest.slice(0, amp)
    const eq = segment.indexOf('=')
    const key = eq === -1 ? segment : segment.slice(0, eq)
    const greedy = key ? GREEDY_CODECS[key] : undefined
    if (greedy) {
      params.set(key, greedy.decode(eq === -1 ? '' : rest.slice(key.length + 1)))
      break
    }
    if (key) params.set(key, decodePart(eq === -1 ? '' : segment.slice(eq + 1)))
    if (amp === -1) break
    rest = rest.slice(amp + 1)
  }
  return params
}

const boolParam = (params: Map<string, string>, key: string, fallback: boolean): boolean => {
  const value = params.get(key)
  return value === undefined ? fallback : value !== '0' && value !== 'false'
}

const numberParam = (params: Map<string, string>, key: string, fallback: number): number => {
  const value = Number(params.get(key))
  return Number.isFinite(value) && value > 0 ? value : fallback
}

/** The greedy source key is written last — everything after it belongs to the embedded URL. */
export const toQuery = ({ frame, viewport }: AppConfig): string => {
  const parts: string[] = []
  const add = (key: string, value: string) => parts.push(`${key}=${(GREEDY_CODECS[key]?.encode ?? encodePart)(value)}`)
  if (frame.mode !== 'url') add('mode', frame.mode)
  add('allow', frame.allow)
  if (frame.sandboxEnabled) add('sandbox', frame.sandbox)
  if (frame.credentialless) add('credentialless', '1')
  if (!frame.allowFullscreen) add('allowfullscreen', '0')
  if (frame.referrerPolicy) add('referrerpolicy', frame.referrerPolicy)
  if (frame.loading !== 'eager') add('loading', frame.loading)
  if (frame.name) add('name', frame.name)
  add('w', String(viewport.width))
  add('h', String(viewport.height))
  if (viewport.fill) add('fill', '1')
  if (viewport.zoom !== 1) add('zoom', String(viewport.zoom))
  if (frame.mode === 'srcdoc') add('srcdoc', frame.srcdoc)
  else add('url', frame.url)
  return parts.join('&')
}

export const fromQuery = (search: string): AppConfig | null => {
  const params = parseQuery(search)
  if (!params.size) return null
  const mode = params.get('mode') === 'srcdoc' || params.has('srcdoc') ? 'srcdoc' : 'url'
  return {
    frame: {
      mode,
      url: params.get('url') ?? DEFAULT_FRAME.url,
      srcdoc: params.get('srcdoc') ?? DEFAULT_FRAME.srcdoc,
      allow: params.get('allow') ?? DEFAULT_FRAME.allow,
      sandboxEnabled: params.has('sandbox'),
      sandbox: params.get('sandbox') || DEFAULT_FRAME.sandbox,
      credentialless: boolParam(params, 'credentialless', false),
      allowFullscreen: boolParam(params, 'allowfullscreen', true),
      referrerPolicy: params.get('referrerpolicy') ?? '',
      loading: params.get('loading') === 'lazy' ? 'lazy' : 'eager',
      name: params.get('name') ?? '',
    },
    viewport: {
      width: numberParam(params, 'w', DEFAULT_VIEWPORT.width),
      height: numberParam(params, 'h', DEFAULT_VIEWPORT.height),
      fill: boolParam(params, 'fill', false),
      zoom: numberParam(params, 'zoom', 1),
    },
  }
}

export const shareLink = (config: AppConfig): string =>
  `${window.location.origin}${window.location.pathname}?${toQuery(config)}`

export const saveConfig = (config: AppConfig) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch {
    /* storage can be unavailable (private mode, blocked cookies) — not worth failing over */
  }
}

export const loadStoredConfig = (): AppConfig | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AppConfig>
    return {
      frame: { ...DEFAULT_FRAME, ...parsed.frame },
      viewport: { ...DEFAULT_VIEWPORT, ...parsed.viewport },
    }
  } catch {
    return null
  }
}

/** Boots from a shared link when there is one, otherwise the last session, otherwise defaults. */
export const initialConfig = (): AppConfig => fromQuery(window.location.search) ?? loadStoredConfig() ?? DEFAULT_CONFIG

const escapeAttribute = (value: string): string => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

/** The `<iframe>` tag the current settings produce, for copy-pasting into a real page. */
export const toEmbedCode = ({ frame, viewport }: AppConfig): string => {
  const attributes: string[] = [
    frame.mode === 'srcdoc' ? `srcdoc="${escapeAttribute(frame.srcdoc)}"` : `src="${escapeAttribute(frame.url)}"`,
    `width="${viewport.fill ? '100%' : viewport.width}"`,
    `height="${viewport.height}"`,
  ]
  if (frame.name) attributes.push(`name="${escapeAttribute(frame.name)}"`)
  if (frame.allow.trim()) attributes.push(`allow="${escapeAttribute(frame.allow.trim())}"`)
  if (frame.sandboxEnabled) attributes.push(`sandbox="${escapeAttribute(frame.sandbox.trim())}"`)
  if (frame.credentialless) attributes.push('credentialless')
  if (frame.allowFullscreen) attributes.push('allowfullscreen')
  if (frame.referrerPolicy) attributes.push(`referrerpolicy="${frame.referrerPolicy}"`)
  if (frame.loading === 'lazy') attributes.push('loading="lazy"')
  return `<iframe\n  ${attributes.join('\n  ')}\n></iframe>`
}
