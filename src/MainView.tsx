import { useEffect, useRef, useState } from 'react'
import Head from 'next/head'
import { AllowDialog } from './AllowDialog'
import { IframeStage } from './IframeStage'
import type { FrameStatus } from './IframeStage'
import { SandboxDialog } from './SandboxDialog'
import { BREAKPOINTS, ZOOM_LEVELS } from './breakpoints'
import { parseAllow } from './allow-features'
import { parseSandbox } from './sandbox-tokens'
import {
  DEFAULT_CONFIG,
  REFERRER_POLICIES,
  initialConfig,
  normalizeUrl,
  saveConfig,
  shareLink,
  toEmbedCode,
  toQuery,
} from './config'
import type { AppConfig, FrameConfig, ViewportConfig } from './config'

const BOOT: AppConfig = typeof window === 'undefined' ? DEFAULT_CONFIG : initialConfig()

/**
 * The API probe page (this repo's pages/testing.tsx), deployed to a different origin on purpose —
 * embedding it from here has to be cross-origin for the permission tests to mean anything.
 */
const TESTING_PAGE_URL = 'https://manablade.com/iframe-testing'

const statusLabel: Record<FrameStatus['state'], string> = {
  empty: 'Idle',
  loading: 'Loading',
  loaded: 'Loaded',
  blank: 'Blank',
  error: 'Error',
}

export const MainView = () => {
  const [draft, setDraft] = useState<FrameConfig>(BOOT.frame)
  const [applied, setApplied] = useState<FrameConfig>(BOOT.frame)
  const [viewport, setViewport] = useState<ViewportConfig>(BOOT.viewport)
  const [mountKey, setMountKey] = useState(0)
  const [status, setStatus] = useState<FrameStatus>({ state: 'loading', message: 'Loading…' })
  const [allowOpen, setAllowOpen] = useState(false)
  const [sandboxOpen, setSandboxOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const dirty = JSON.stringify(draft) !== JSON.stringify(applied)
  const config: AppConfig = { frame: applied, viewport }
  const patch = (values: Partial<FrameConfig>) => setDraft(current => ({ ...current, ...values }))

  const apply = (override?: Partial<FrameConfig>) => {
    const next = { ...draft, ...override, url: normalizeUrl(override?.url ?? draft.url) }
    setDraft(next)
    setApplied(next)
    setMountKey(key => key + 1)
  }

  const flash = (message: string) => {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 1600)
  }

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text)
      flash(message)
    } catch {
      flash('Copy failed — clipboard blocked')
    }
  }

  // Keep the address bar and the saved session in sync with what is actually mounted.
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = toQuery({ frame: applied, viewport })
      window.history.replaceState(null, '', `${window.location.pathname}?${query}`)
      saveConfig({ frame: applied, viewport })
    }, 250)
    return () => clearTimeout(timer)
  }, [applied, viewport])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  return (
    <>
      <Head>
        <title>Iframe Tester — preview any page embedded in an iframe</title>
        <meta
          name="description"
          content="Embed any URL in an iframe with custom allow, sandbox and credentialless attributes, at any viewport size."
        />
      </Head>
      <div id="app">
        <header className="topbar">
          <div className="row">
            <div className="segmented mode-toggle" role="group" aria-label="Source">
              <button
                type="button"
                className={draft.mode === 'url' ? 'is-active' : undefined}
                onClick={() => patch({ mode: 'url' })}
              >
                URL
              </button>
              <button
                type="button"
                className={draft.mode === 'srcdoc' ? 'is-active' : undefined}
                onClick={() => patch({ mode: 'srcdoc' })}
              >
                srcdoc
              </button>
            </div>
            {draft.mode === 'url' ? (
              <input
                type="text"
                className="url-input"
                placeholder="https://example.com"
                spellCheck={false}
                value={draft.url}
                onChange={event => patch({ url: event.target.value })}
                onKeyDown={event => {
                  if (event.key === 'Enter') apply()
                }}
              />
            ) : (
              <textarea
                className="url-input srcdoc-input"
                placeholder="<h1>Inline HTML</h1>"
                spellCheck={false}
                value={draft.srcdoc}
                onChange={event => patch({ srcdoc: event.target.value })}
              />
            )}
            <button type="button" className={`btn primary${dirty ? ' is-dirty' : ''}`} onClick={() => apply()}>
              {dirty ? 'Apply & remount' : 'Remount'}
            </button>
            <button
              type="button"
              className="btn"
              title="Copy a link that reopens this exact setup"
              onClick={() => copy(shareLink(config), 'Share link copied')}
            >
              Share
            </button>
            <button
              type="button"
              className="btn"
              title={`Load ${TESTING_PAGE_URL} — a cross-origin page with a button per API, so you can see what each allow directive actually unlocks`}
              onClick={() => apply({ mode: 'url', url: TESTING_PAGE_URL })}
            >
              Testing page
            </button>
          </div>

          <div className="row">
            <label className="field grow">
              <span className="field-label">allow</span>
              <input
                type="text"
                spellCheck={false}
                placeholder="camera; microphone; geolocation *"
                value={draft.allow}
                onChange={event => patch({ allow: event.target.value })}
              />
            </label>
            <button type="button" className="btn" onClick={() => setAllowOpen(true)}>
              Browse features… <span className="count">{parseAllow(draft.allow).length}</span>
            </button>
          </div>

          <div className="row">
            <label className="field grow">
              <span className="field-label">
                <input
                  type="checkbox"
                  checked={draft.sandboxEnabled}
                  onChange={event => patch({ sandboxEnabled: event.target.checked })}
                />
                sandbox
              </span>
              <input
                type="text"
                spellCheck={false}
                placeholder="(empty — everything blocked)"
                disabled={!draft.sandboxEnabled}
                value={draft.sandbox}
                onChange={event => patch({ sandbox: event.target.value })}
              />
            </label>
            <button type="button" className="btn" disabled={!draft.sandboxEnabled} onClick={() => setSandboxOpen(true)}>
              Browse tokens… <span className="count">{parseSandbox(draft.sandbox).length}</span>
            </button>
          </div>

          <div className="row row-flags">
            <label className="check" title="Chromium: load the frame in an ephemeral, cookieless context.">
              <input
                type="checkbox"
                checked={draft.credentialless}
                onChange={event => patch({ credentialless: event.target.checked })}
              />
              credentialless
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={draft.allowFullscreen}
                onChange={event => patch({ allowFullscreen: event.target.checked })}
              />
              allowfullscreen
            </label>
            <label className="check" title="Defer loading until the frame is scrolled into view.">
              <input
                type="checkbox"
                checked={draft.loading === 'lazy'}
                onChange={event => patch({ loading: event.target.checked ? 'lazy' : 'eager' })}
              />
              loading=lazy
            </label>
            <label className="field" title="How much of this page's URL is sent as the Referer header.">
              <span className="field-label">referrerpolicy</span>
              <select value={draft.referrerPolicy} onChange={event => patch({ referrerPolicy: event.target.value })}>
                {REFERRER_POLICIES.map(policy => (
                  <option key={policy} value={policy}>
                    {policy || '(browser default)'}
                  </option>
                ))}
              </select>
            </label>
            <label className="field" title="Frame name — the target of window.open() and window.parent.frames.">
              <span className="field-label">name</span>
              <input
                type="text"
                className="name-input"
                spellCheck={false}
                value={draft.name}
                onChange={event => patch({ name: event.target.value })}
              />
            </label>
            <button type="button" className="text-btn" onClick={() => setDraft(DEFAULT_CONFIG.frame)}>
              Reset attributes
            </button>
          </div>

          <div className="row row-size">
            <span className="row-title">Size</span>
            <input
              type="number"
              className="size-input"
              min={80}
              step={10}
              disabled={viewport.fill}
              value={viewport.width}
              onChange={event => setViewport(v => ({ ...v, width: Number(event.target.value) || v.width }))}
            />
            <span className="times">×</span>
            <input
              type="number"
              className="size-input"
              min={80}
              step={10}
              value={viewport.height}
              onChange={event => setViewport(v => ({ ...v, height: Number(event.target.value) || v.height }))}
            />
            <button
              type="button"
              className="btn icon-btn"
              title="Swap width and height"
              disabled={viewport.fill}
              onClick={() => setViewport(v => ({ ...v, width: v.height, height: v.width }))}
            >
              ⇄
            </button>
            <div className="segmented breakpoints" role="group" aria-label="Breakpoints">
              {BREAKPOINTS.map(breakpoint => (
                <button
                  key={breakpoint.label}
                  type="button"
                  title={breakpoint.title}
                  className={
                    !viewport.fill && viewport.width === breakpoint.width && viewport.height === breakpoint.height
                      ? 'is-active'
                      : undefined
                  }
                  onClick={() =>
                    setViewport(v => ({ ...v, fill: false, width: breakpoint.width, height: breakpoint.height }))
                  }
                >
                  {breakpoint.label}
                </button>
              ))}
            </div>
            <label className="check" title="Stretch the frame to the full width of the page.">
              <input
                type="checkbox"
                checked={viewport.fill}
                onChange={event => setViewport(v => ({ ...v, fill: event.target.checked, zoom: 1 }))}
              />
              Fill width
            </label>
            <div className="segmented zoom" role="group" aria-label="Zoom">
              {ZOOM_LEVELS.map(zoom => (
                <button
                  key={zoom}
                  type="button"
                  title={`Scale the frame to ${zoom * 100}% — the page inside still sees ${viewport.width}px.`}
                  disabled={viewport.fill}
                  className={viewport.zoom === zoom ? 'is-active' : undefined}
                  onClick={() => setViewport(v => ({ ...v, zoom }))}
                >
                  {zoom * 100}%
                </button>
              ))}
            </div>
          </div>

          <div className="row row-status">
            <span className={`status status-${status.state}`}>{statusLabel[status.state]}</span>
            <span className="status-detail">{status.detail ?? status.message}</span>
            {dirty && <span className="dirty-flag">Unapplied attribute changes</span>}
            <span className="spacer" />
            {toast && <span className="toast">{toast}</span>}
            <button type="button" className="text-btn" onClick={() => copy(toEmbedCode(config), 'Embed code copied')}>
              Copy embed code
            </button>
          </div>
        </header>

        <IframeStage
          frame={applied}
          viewport={viewport}
          mountKey={mountKey}
          onStatus={setStatus}
          onResize={(width, height) =>
            setViewport(v => (v.width === width && v.height === height ? v : { ...v, width, height }))
          }
        />

        <footer className="app-footer">
          <p>
            Size and zoom apply live. Attributes need <b>Apply</b> — the frame is destroyed and rebuilt from scratch, so
            every test starts clean. Drag the bottom-right corner of the frame to resize it. Share links carry the whole
            setup: <code>?url=https://example.com</code>.
          </p>
          <a href="https://github.com/verekia/iframe" target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </footer>

        <AllowDialog
          open={allowOpen}
          onClose={() => setAllowOpen(false)}
          allow={draft.allow}
          onChange={allow => patch({ allow })}
        />
        <SandboxDialog
          open={sandboxOpen}
          onClose={() => setSandboxOpen(false)}
          sandbox={draft.sandbox}
          onChange={sandbox => patch({ sandbox })}
        />
      </div>
    </>
  )
}
