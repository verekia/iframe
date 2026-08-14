export type SandboxToken = {
  name: string
  description: string
  note?: string
}

/**
 * `sandbox` tokens. An empty `sandbox` attribute is the most restrictive setting;
 * each token below lifts one restriction.
 */
export const SANDBOX_TOKENS: SandboxToken[] = [
  { name: 'allow-scripts', description: 'Run JavaScript.' },
  {
    name: 'allow-same-origin',
    description:
      'Keep the frame on its real origin instead of an opaque one — cookies, storage and same-origin reads work.',
    note: 'With allow-scripts, a same-origin frame can remove its own sandbox',
  },
  { name: 'allow-forms', description: 'Submit forms.' },
  { name: 'allow-modals', description: 'alert(), confirm(), prompt(), print().' },
  { name: 'allow-popups', description: 'window.open() and target="_blank".' },
  { name: 'allow-popups-to-escape-sandbox', description: 'Popups open unsandboxed instead of inheriting the sandbox.' },
  { name: 'allow-downloads', description: 'Start downloads.' },
  { name: 'allow-top-navigation', description: 'Navigate the top-level page, with or without a gesture.' },
  {
    name: 'allow-top-navigation-by-user-activation',
    description: 'Navigate the top-level page, but only from a user gesture.',
  },
  {
    name: 'allow-top-navigation-to-custom-protocols',
    description: 'Open external protocol handlers (mailto:, custom schemes).',
  },
  { name: 'allow-pointer-lock', description: 'Pointer Lock API.' },
  { name: 'allow-orientation-lock', description: 'Lock the screen orientation.' },
  { name: 'allow-presentation', description: 'Presentation API sessions.' },
  {
    name: 'allow-storage-access-by-user-activation',
    description: 'Request storage access (third-party cookies) after a gesture.',
  },
  {
    name: 'allow-same-site-none-cookies',
    description: 'Send SameSite=None cookies from an opaque origin.',
    note: 'Experimental',
  },
]

export const parseSandbox = (sandbox: string): string[] => sandbox.split(/\s+/).filter(Boolean)

export const hasSandboxToken = (sandbox: string, name: string): boolean => parseSandbox(sandbox).includes(name)

export const toggleSandboxToken = (sandbox: string, name: string): string => {
  const tokens = parseSandbox(sandbox)
  const next = tokens.includes(name) ? tokens.filter(token => token !== name) : [...tokens, name]
  return next.join(' ')
}
