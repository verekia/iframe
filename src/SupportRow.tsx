import { BROWSER_LABELS } from './browser-support'
import type { FeatureSupport } from './browser-support'

const BROWSERS = Object.keys(BROWSER_LABELS) as (keyof FeatureSupport)[]

const describe = (label: string, { added, flag, partial }: FeatureSupport[keyof FeatureSupport]): string => {
  if (added === false) return `${label} does not honour this directive.`
  const qualifier = flag ? ', behind a flag' : partial ? ', partially' : ''
  return `${label} honours it since ${added}${qualifier}.`
}

/** Per-browser support for one directive. Renders nothing when there is no compat data. */
export const SupportRow = ({ support }: { support?: FeatureSupport }) => {
  if (!support) return null
  return (
    <span className="support-row">
      {BROWSERS.map(browser => {
        const item = support[browser]
        const label = BROWSER_LABELS[browser]
        const state = item.added === false ? 'is-no' : item.flag || item.partial ? 'is-partial' : 'is-yes'
        return (
          <span key={browser} className={`support ${state}`} title={describe(label, item)}>
            {label} {item.added === false ? '✕' : item.added}
            {item.flag && ' ⚑'}
            {item.partial && ' ~'}
          </span>
        )
      })}
    </span>
  )
}
