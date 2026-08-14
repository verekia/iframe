import { Dialog } from './Dialog'
import { SANDBOX_TOKENS, hasSandboxToken, toggleSandboxToken } from './sandbox-tokens'

type Props = {
  open: boolean
  onClose: () => void
  sandbox: string
  onChange: (sandbox: string) => void
}

export const SandboxDialog = ({ open, onClose, sandbox, onChange }: Props) => (
  <Dialog
    open={open}
    onClose={onClose}
    title="Sandbox tokens"
    subtitle={
      <>
        An empty <code>sandbox</code> attribute blocks everything; each token lifts one restriction.
      </>
    }
    toolbar={
      <button type="button" className="text-btn" onClick={() => onChange('')}>
        Clear all tokens
      </button>
    }
  >
    <ul className="token-list">
      {SANDBOX_TOKENS.map(token => {
        const active = hasSandboxToken(sandbox, token.name)
        return (
          <li key={token.name}>
            <button
              type="button"
              className={`token${active ? ' is-active' : ''}`}
              onClick={() => onChange(toggleSandboxToken(sandbox, token.name))}
            >
              <span className="token-name">
                {active && <span className="token-check">✓</span>}
                {token.name}
              </span>
              <span className="token-desc">{token.description}</span>
              {token.note && <span className="token-note">{token.note}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  </Dialog>
)
