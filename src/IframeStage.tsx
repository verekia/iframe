import { useEffect, useRef } from 'react'
import type { FrameConfig, ViewportConfig } from './config'

export type FrameStatus = {
  state: 'empty' | 'loading' | 'loaded' | 'blank' | 'error'
  message: string
  detail?: string
}

type Props = {
  frame: FrameConfig
  viewport: ViewportConfig
  /** Bumped on every Apply/Remount — the effect tears the old element down and builds a fresh one. */
  mountKey: number
  onStatus: (status: FrameStatus) => void
  onResize: (width: number, height: number) => void
}

/**
 * There is no way to tell a successful cross-origin load from an X-Frame-Options / CSP
 * frame-ancestors refusal: the load event fires either way, every property access throws
 * SecurityError either way, and both produce identical resource-timing entries. So report what is
 * actually known and point at the console, rather than guessing and being confidently wrong.
 */
const probeFrame = (frameEl: HTMLIFrameElement): FrameStatus => {
  let href: string | undefined
  try {
    href = frameEl.contentWindow?.location.href
  } catch {
    return {
      state: 'loaded',
      message: 'Load event fired',
      detail:
        'Cross-origin — contents are opaque. If the frame is blank the site refused to be framed; the console names the header.',
    }
  }
  if (href === undefined)
    return { state: 'error', message: 'No document', detail: 'The frame has no browsing context.' }
  if (href === 'about:srcdoc') return { state: 'loaded', message: 'Loaded', detail: 'srcdoc document.' }
  if (href === 'about:blank') {
    return { state: 'blank', message: 'Blank', detail: 'The frame never navigated — it is still about:blank.' }
  }
  return { state: 'loaded', message: 'Loaded', detail: `Same-origin document — ${href}` }
}

export const IframeStage = ({ frame, viewport, mountKey, onStatus, onResize }: Props) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef(onStatus)
  const resizeRef = useRef(onResize)
  statusRef.current = onStatus
  resizeRef.current = onResize

  const resizable = !viewport.fill && viewport.zoom === 1

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    host.replaceChildren()

    const source = frame.mode === 'srcdoc' ? frame.srcdoc : frame.url.trim()
    if (!source) {
      statusRef.current({ state: 'empty', message: 'No source', detail: 'Enter a URL, then hit Apply.' })
      return
    }

    const frameEl = document.createElement('iframe')
    frameEl.className = 'frame-el'
    if (frame.mode === 'srcdoc') frameEl.srcdoc = frame.srcdoc
    else frameEl.src = frame.url.trim()
    if (frame.name) frameEl.name = frame.name
    if (frame.allow.trim()) frameEl.setAttribute('allow', frame.allow.trim())
    if (frame.sandboxEnabled) frameEl.setAttribute('sandbox', frame.sandbox.trim())
    // Not in the HTMLIFrameElement interface — Chromium reads it straight off the attribute.
    if (frame.credentialless) frameEl.setAttribute('credentialless', '')
    if (frame.allowFullscreen) frameEl.setAttribute('allowfullscreen', '')
    if (frame.referrerPolicy) frameEl.setAttribute('referrerpolicy', frame.referrerPolicy)
    frameEl.setAttribute('loading', frame.loading)

    const started = performance.now()
    const onLoad = () => {
      const status = probeFrame(frameEl)
      const ms = Math.round(performance.now() - started)
      statusRef.current({ ...status, detail: [`${ms} ms`, status.detail].filter(Boolean).join(' — ') })
    }
    const onError = () =>
      statusRef.current({ state: 'error', message: 'Error event', detail: 'The frame fired an error event.' })

    frameEl.addEventListener('load', onLoad)
    frameEl.addEventListener('error', onError)
    statusRef.current({
      state: 'loading',
      message: 'Loading…',
      detail: frame.loading === 'lazy' ? 'Lazy — loads when scrolled into view.' : undefined,
    })
    host.append(frameEl)

    return () => {
      frameEl.removeEventListener('load', onLoad)
      frameEl.removeEventListener('error', onError)
      frameEl.remove()
    }
  }, [frame, mountKey])

  useEffect(() => {
    const host = hostRef.current
    if (!host || !resizable) return
    const observer = new ResizeObserver(entries => {
      const size = entries[0]?.borderBoxSize?.[0]
      if (size) resizeRef.current(Math.round(size.inlineSize), Math.round(size.blockSize))
    })
    observer.observe(host)
    return () => observer.disconnect()
  }, [resizable])

  const scaled = viewport.zoom !== 1

  return (
    <div className="stage">
      <div
        className={`stage-scaler${scaled ? ' is-scaled' : ''}`}
        style={{
          width: viewport.fill ? '100%' : viewport.width * viewport.zoom,
          height: scaled ? viewport.height * viewport.zoom : undefined,
        }}
      >
        <div
          ref={hostRef}
          className={`frame-box${resizable ? ' is-resizable' : ''}`}
          style={{
            width: viewport.fill ? '100%' : viewport.width,
            height: viewport.height,
            transform: scaled ? `scale(${viewport.zoom})` : undefined,
          }}
        />
      </div>
    </div>
  )
}
