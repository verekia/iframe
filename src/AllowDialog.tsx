import { useEffect, useRef, useState } from 'react'
import { Dialog } from './Dialog'
import { SupportRow } from './SupportRow'
import { ALLOW_SUPPORT } from './browser-support'
import {
  ALLOWLIST_VALUES,
  ALLOW_GROUPS,
  STATUS_LABELS,
  hasAllowFeature,
  matchesFeature,
  parseAllow,
  toggleAllowFeature,
} from './allow-features'

type Props = {
  open: boolean
  onClose: () => void
  allow: string
  onChange: (allow: string) => void
}

export const AllowDialog = ({ open, onClose, allow, onChange }: Props) => {
  const [value, setValue] = useState<string>('')
  const [custom, setCustom] = useState('')
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  const useCustom = value === 'custom'
  const effectiveValue = useCustom ? custom.trim() : value
  const needle = query.trim().toLowerCase()
  const groups = ALLOW_GROUPS.map(group => ({
    title: group.title,
    features: group.features.filter(feature => matchesFeature(feature, needle)),
  })).filter(group => group.features.length)
  const matches = groups.reduce((total, group) => total + group.features.length, 0)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Permissions Policy features"
      subtitle={
        <>
          Click a feature to add it to <code>allow</code>, click it again to remove it. {parseAllow(allow).length}{' '}
          currently set.
          <span className="dialog-legend">
            Version pills say which browsers honour the directive in <code>allow</code> (per MDN); the status badge says
            where the API itself ships. They can differ — Firefox parses <code>serial</code> without implementing Web
            Serial.
          </span>
        </>
      }
      toolbar={
        <>
          <input
            ref={searchRef}
            type="search"
            className="dialog-search"
            placeholder="Filter by name, API or purpose — try “share”, “passkey”, “webcam”…"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
          <span className="toolbar-label">Add as</span>
          <div className="segmented" role="group" aria-label="Allowlist value">
            {ALLOWLIST_VALUES.map(option => (
              <button
                key={option.label}
                type="button"
                title={option.title}
                className={value === option.value ? 'is-active' : undefined}
                onClick={() => setValue(option.value)}
              >
                {option.label}
              </button>
            ))}
            <button
              type="button"
              title="A specific origin, e.g. https://embed.example.com"
              className={useCustom ? 'is-active' : undefined}
              onClick={() => setValue('custom')}
            >
              origin
            </button>
          </div>
          {useCustom && (
            <input
              type="text"
              className="dialog-origin"
              placeholder="https://embed.example.com"
              value={custom}
              onChange={event => setCustom(event.target.value)}
            />
          )}
        </>
      }
    >
      {groups.map(group => (
        <section key={group.title} className="dialog-group">
          <h3>{group.title}</h3>
          <ul className="token-list">
            {group.features.map(feature => {
              const active = hasAllowFeature(allow, feature.name)
              return (
                <li key={feature.name}>
                  <button
                    type="button"
                    className={`token${active ? ' is-active' : ''}`}
                    onClick={() => onChange(toggleAllowFeature(allow, feature.name, effectiveValue))}
                  >
                    <span className="token-head">
                      <span className="token-name">
                        {active && <span className="token-check">✓</span>}
                        {feature.name}
                      </span>
                      {feature.status && (
                        <span className={`token-status is-${feature.status}`}>{STATUS_LABELS[feature.status]}</span>
                      )}
                    </span>
                    <span className="token-api">{feature.api}</span>
                    <span className="token-desc">{feature.description}</span>
                    <SupportRow support={ALLOW_SUPPORT[feature.name]} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {!matches && <p className="dialog-empty">No feature matches “{query}”.</p>}
    </Dialog>
  )
}
