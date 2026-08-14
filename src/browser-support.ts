/**
 * Per-directive support for the iframe `allow` and `sandbox` attributes.
 *
 * Generated from @mdn/browser-compat-data 8.0.11 — specifically
 * `html.elements.iframe.allow` and `html.elements.iframe.sandbox`, which describe whether a
 * browser honours the directive on the element. Do not substitute the
 * `http.headers.Permissions-Policy` data: that tracks the response header, which neither Firefox
 * nor Safari ships, so every directive reads as unsupported there even though both honour the
 * attribute.
 *
 * Directives with no entry here have no compat data — they are the Chromium-only and experimental
 * ones, already flagged by the feature's own status badge.
 */
export type BrowserSupport = {
  /** Version the directive landed in, or false if the browser does not honour it. */
  added: string | false
  /** Shipped, but only behind a flag. */
  flag?: boolean
  /** Honoured, but incompletely. */
  partial?: boolean
}

export type FeatureSupport = Record<'chrome' | 'firefox' | 'safari', BrowserSupport>

export const BROWSER_LABELS: Record<keyof FeatureSupport, string> = {
  chrome: 'Chrome',
  firefox: 'Firefox',
  safari: 'Safari',
}

export const ALLOW_SUPPORT: Record<string, FeatureSupport> = {
  accelerometer: { chrome: { added: '66' }, firefox: { added: false }, safari: { added: false } },
  'ambient-light-sensor': { chrome: { added: '66', flag: true }, firefox: { added: false }, safari: { added: false } },
  'attribution-reporting': { chrome: { added: '117' }, firefox: { added: false }, safari: { added: false } },
  autoplay: { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: false } },
  bluetooth: { chrome: { added: '104' }, firefox: { added: false }, safari: { added: false } },
  'browsing-topics': { chrome: { added: '115' }, firefox: { added: false }, safari: { added: false } },
  camera: { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: '11.1' } },
  'compute-pressure': { chrome: { added: '125' }, firefox: { added: false }, safari: { added: false } },
  'cross-origin-isolated': { chrome: { added: '87' }, firefox: { added: false }, safari: { added: false } },
  'display-capture': { chrome: { added: '94' }, firefox: { added: '74' }, safari: { added: '13' } },
  'document-domain': { chrome: { added: '64', flag: true }, firefox: { added: '74' }, safari: { added: false } },
  'encrypted-media': { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: false } },
  fullscreen: { chrome: { added: '62' }, firefox: { added: '80' }, safari: { added: false } },
  gamepad: { chrome: { added: false }, firefox: { added: '91', partial: true }, safari: { added: false } },
  geolocation: { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: false } },
  gyroscope: { chrome: { added: '66' }, firefox: { added: false }, safari: { added: false } },
  hid: { chrome: { added: '89' }, firefox: { added: false }, safari: { added: false } },
  'identity-credentials-get': { chrome: { added: '110' }, firefox: { added: false }, safari: { added: false } },
  'idle-detection': { chrome: { added: '94' }, firefox: { added: false }, safari: { added: false } },
  'local-fonts': { chrome: { added: '103' }, firefox: { added: false }, safari: { added: false } },
  magnetometer: { chrome: { added: '66', flag: true }, firefox: { added: false }, safari: { added: false } },
  microphone: { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: '11.1' } },
  midi: { chrome: { added: '64' }, firefox: { added: '74' }, safari: { added: false } },
  'otp-credentials': { chrome: { added: '93' }, firefox: { added: false }, safari: { added: false } },
  payment: { chrome: { added: '60' }, firefox: { added: '74' }, safari: { added: false } },
  'picture-in-picture': { chrome: { added: '69' }, firefox: { added: '153' }, safari: { added: false } },
  'publickey-credentials-create': { chrome: { added: false }, firefox: { added: '123' }, safari: { added: false } },
  'publickey-credentials-get': { chrome: { added: '84' }, firefox: { added: '118' }, safari: { added: false } },
  'screen-wake-lock': { chrome: { added: '84' }, firefox: { added: '126' }, safari: { added: '16.4' } },
  serial: { chrome: { added: '89' }, firefox: { added: '151' }, safari: { added: false } },
  'speaker-selection': { chrome: { added: false }, firefox: { added: '116' }, safari: { added: false } },
  'storage-access': { chrome: { added: '113' }, firefox: { added: false }, safari: { added: false } },
  usb: { chrome: { added: '60' }, firefox: { added: false }, safari: { added: false } },
  'web-share': { chrome: { added: '86' }, firefox: { added: '81' }, safari: { added: false } },
  'window-management': { chrome: { added: '100' }, firefox: { added: false }, safari: { added: false } },
  'xr-spatial-tracking': { chrome: { added: '79' }, firefox: { added: false }, safari: { added: false } },
}

export const SANDBOX_SUPPORT: Record<string, FeatureSupport> = {
  'allow-downloads': { chrome: { added: '83' }, firefox: { added: '82' }, safari: { added: '17' } },
  'allow-forms': { chrome: { added: '5' }, firefox: { added: '≤49' }, safari: { added: '5' } },
  'allow-modals': { chrome: { added: '46' }, firefox: { added: '49' }, safari: { added: '11.1' } },
  'allow-orientation-lock': { chrome: { added: '68' }, firefox: { added: '≤49' }, safari: { added: false } },
  'allow-pointer-lock': { chrome: { added: '23' }, firefox: { added: '≤49' }, safari: { added: '10.1' } },
  'allow-popups': { chrome: { added: '17' }, firefox: { added: '28' }, safari: { added: '6' } },
  'allow-popups-to-escape-sandbox': { chrome: { added: '46' }, firefox: { added: '49' }, safari: { added: '11.1' } },
  'allow-presentation': { chrome: { added: '53' }, firefox: { added: '50' }, safari: { added: false } },
  'allow-same-origin': { chrome: { added: '5' }, firefox: { added: '≤49' }, safari: { added: '5' } },
  'allow-scripts': { chrome: { added: '5' }, firefox: { added: '≤49' }, safari: { added: '5' } },
  'allow-storage-access-by-user-activation': {
    chrome: { added: '113' },
    firefox: { added: '65' },
    safari: { added: '11.1' },
  },
  'allow-top-navigation': { chrome: { added: '6' }, firefox: { added: '≤49' }, safari: { added: '5' } },
  'allow-top-navigation-by-user-activation': {
    chrome: { added: '58' },
    firefox: { added: '79' },
    safari: { added: '11.1' },
  },
  'allow-top-navigation-to-custom-protocols': {
    chrome: { added: false },
    firefox: { added: '101' },
    safari: { added: '16' },
  },
}
