/**
 * The Permissions Policy registry, as usable in an iframe `allow` attribute.
 *
 * Sourced from the W3C registry (w3c/webappsec-permissions-policy/features.md), MDN's
 * Permissions-Policy directive list and the Privacy Sandbox docs. `status` describes real-world
 * support rather than spec status — every directive is nominally "experimental", which is no help
 * when you are trying to work out why an embed misbehaves.
 */
export type FeatureStatus = 'chromium' | 'experimental' | 'deprecated'

export type AllowFeature = {
  name: string
  /** The JS entry point or HTTP header the directive gates. */
  api: string
  description: string
  status?: FeatureStatus
  /** Extra search terms for words that appear in neither the name nor the description. */
  keywords?: string
}

export type AllowGroup = {
  title: string
  features: AllowFeature[]
}

export const STATUS_LABELS: Record<FeatureStatus, string> = {
  chromium: 'Chromium only',
  experimental: 'Experimental',
  deprecated: 'Deprecated',
}

export const ALLOW_GROUPS: AllowGroup[] = [
  {
    title: 'Media & capture',
    features: [
      {
        name: 'camera',
        api: 'navigator.mediaDevices.getUserMedia({ video })',
        description: 'Video input devices — the webcam.',
        keywords: 'webcam video call',
      },
      {
        name: 'microphone',
        api: 'navigator.mediaDevices.getUserMedia({ audio })',
        description: 'Audio input devices — the microphone.',
        keywords: 'mic voice recording',
      },
      {
        name: 'display-capture',
        api: 'navigator.mediaDevices.getDisplayMedia()',
        description: 'Capturing a screen, window or tab.',
        keywords: 'screen share screenshare recording',
      },
      {
        name: 'autoplay',
        api: '<video autoplay>, HTMLMediaElement.play()',
        description: 'Starting media playback without a user gesture.',
        keywords: 'video audio sound',
      },
      {
        name: 'encrypted-media',
        api: 'navigator.requestMediaKeySystemAccess()',
        description: 'DRM-protected playback through Encrypted Media Extensions — Widevine, PlayReady, FairPlay.',
        keywords: 'eme drm netflix widevine',
      },
      {
        name: 'fullscreen',
        api: 'Element.requestFullscreen()',
        description: 'Letting the frame take over the whole screen.',
      },
      {
        name: 'picture-in-picture',
        api: 'HTMLVideoElement.requestPictureInPicture()',
        description: 'Popping video out into a floating always-on-top window.',
        keywords: 'pip floating video',
      },
      {
        name: 'speaker-selection',
        api: 'navigator.mediaDevices.selectAudioOutput(), HTMLMediaElement.setSinkId()',
        description: 'Listing and choosing which speaker or headset audio plays through.',
        keywords: 'audio output headphones sink',
      },
      {
        name: 'web-share',
        api: 'navigator.share()',
        description: 'Opening the operating system share sheet.',
        keywords: 'sharing share sheet',
      },
      {
        name: 'mediasession',
        api: 'navigator.mediaSession',
        description: 'Publishing playback metadata and action handlers to OS media controls and lock screens.',
        status: 'experimental',
        keywords: 'now playing lock screen controls',
      },
      {
        name: 'captured-surface-control',
        api: 'CaptureController.forwardWheel(), setZoomLevel()',
        description: 'Scrolling and zooming a tab that the frame is already capturing.',
        status: 'chromium',
        keywords: 'screen share remote control',
      },
      {
        name: 'all-screens-capture',
        api: 'navigator.mediaDevices.getAllScreensMedia()',
        description: 'Capturing every connected display at once, without a picker. Enterprise-policy gated.',
        status: 'chromium',
        keywords: 'multi screen capture kiosk',
      },
      {
        name: 'on-device-speech-recognition',
        api: 'SpeechRecognition.availableOnDevice()',
        description: 'Running Web Speech recognition locally instead of in the cloud.',
        status: 'experimental',
        keywords: 'voice dictation stt',
      },
    ],
  },
  {
    title: 'Sensors & hardware',
    features: [
      {
        name: 'accelerometer',
        api: 'new Accelerometer(), devicemotion',
        description: 'Linear acceleration of the device on three axes.',
        keywords: 'motion shake devicemotion',
      },
      {
        name: 'gyroscope',
        api: 'new Gyroscope(), deviceorientation',
        description: 'Angular velocity — how fast the device is being rotated.',
        keywords: 'orientation rotation tilt',
      },
      {
        name: 'magnetometer',
        api: 'new Magnetometer()',
        description: 'Magnetic field readings, i.e. the compass.',
        keywords: 'compass heading north',
      },
      {
        name: 'ambient-light-sensor',
        api: 'new AmbientLightSensor()',
        description: 'How much light is falling on the device, in lux.',
        status: 'experimental',
        keywords: 'brightness lux light',
      },
      {
        name: 'compute-pressure',
        api: 'new PressureObserver()',
        description: 'CPU and thermal pressure states, for adapting workload — used by video calls.',
        keywords: 'cpu thermal throttling performance',
      },
      {
        name: 'gamepad',
        api: 'navigator.getGamepads(), gamepadconnected',
        description: 'Game controller buttons and axes.',
        keywords: 'controller joystick xbox',
      },
      {
        name: 'hid',
        api: 'navigator.hid.requestDevice()',
        description: 'Raw human-interface devices that have no dedicated API — flight sticks, macro pads.',
        status: 'chromium',
        keywords: 'webhid usb device',
      },
      {
        name: 'serial',
        api: 'navigator.serial.requestPort()',
        description: 'Serial ports, including USB and Bluetooth serial adapters.',
        status: 'chromium',
        keywords: 'webserial uart arduino com port',
      },
      {
        name: 'usb',
        api: 'navigator.usb.requestDevice()',
        description: 'Talking to USB devices directly.',
        status: 'chromium',
        keywords: 'webusb device',
      },
      {
        name: 'bluetooth',
        api: 'navigator.bluetooth.requestDevice()',
        description: 'Bluetooth Low Energy devices.',
        status: 'chromium',
        keywords: 'ble web bluetooth',
      },
      {
        name: 'midi',
        api: 'navigator.requestMIDIAccess()',
        description: 'MIDI instruments and controllers, including SysEx messages.',
        keywords: 'music keyboard instrument sysex',
      },
      {
        name: 'smart-card',
        api: 'navigator.smartCard',
        description: 'PC/SC smart card readers.',
        status: 'experimental',
        keywords: 'chip reader pcsc badge',
      },
      {
        name: 'xr-spatial-tracking',
        api: 'navigator.xr.requestSession()',
        description: 'WebXR sessions and the pose/spatial data that comes with them.',
        keywords: 'webxr vr ar headset immersive',
      },
      {
        name: 'battery',
        api: 'navigator.getBattery()',
        description: 'Battery level and charging state.',
        status: 'experimental',
        keywords: 'power charging level',
      },
    ],
  },
  {
    title: 'Device & environment',
    features: [
      {
        name: 'geolocation',
        api: 'navigator.geolocation.getCurrentPosition()',
        description: "The user's location.",
        keywords: 'gps location position maps',
      },
      {
        name: 'screen-wake-lock',
        api: "navigator.wakeLock.request('screen')",
        description: 'Keeping the screen awake — recipes, navigation, presentations.',
        keywords: 'sleep dim keep awake',
      },
      {
        name: 'idle-detection',
        api: 'new IdleDetector()',
        description: 'Whether the user has stopped interacting with the device, and whether the screen is locked.',
        status: 'chromium',
        keywords: 'away presence afk',
      },
      {
        name: 'keyboard-map',
        api: 'navigator.keyboard.getLayoutMap()',
        description: 'Which character a physical key produces on the current layout — WASD on AZERTY.',
        status: 'chromium',
        keywords: 'layout azerty qwerty keys games',
      },
      {
        name: 'local-fonts',
        api: 'window.queryLocalFonts()',
        description: 'Enumerating the fonts installed on the machine. A strong fingerprinting signal.',
        status: 'chromium',
        keywords: 'font access design tools fingerprint',
      },
      {
        name: 'window-management',
        api: 'window.getScreenDetails()',
        description: 'Details of every connected display, and placing windows on a chosen one.',
        status: 'chromium',
        keywords: 'multi monitor screen placement presentation',
      },
      {
        name: 'clipboard-read',
        api: 'navigator.clipboard.read(), readText()',
        description: 'Reading the system clipboard.',
        status: 'chromium',
        keywords: 'paste copy',
      },
      {
        name: 'clipboard-write',
        api: 'navigator.clipboard.write(), writeText()',
        description: 'Writing to the system clipboard.',
        status: 'chromium',
        keywords: 'copy paste',
      },
      {
        name: 'local-network-access',
        api: 'fetch() to private and loopback addresses',
        description:
          'Requests from a public page to 192.168.x.x, .local or 127.0.0.1. Also spelled local-network and loopback-network in older builds.',
        status: 'experimental',
        keywords: 'private network localhost intranet lan',
      },
      {
        name: 'aria-notify',
        api: 'Element.ariaNotify()',
        description: 'Firing screen-reader announcements directly.',
        status: 'experimental',
        keywords: 'accessibility a11y live region announce',
      },
    ],
  },
  {
    title: 'Identity, payments & credentials',
    features: [
      {
        name: 'payment',
        api: 'new PaymentRequest()',
        description:
          'The browser payment sheet — Google Pay, Apple Pay, saved cards. Commonly needed by checkout embeds.',
        keywords: 'checkout card stripe applepay googlepay',
      },
      {
        name: 'publickey-credentials-get',
        api: 'navigator.credentials.get({ publicKey })',
        description: 'WebAuthn assertions: signing in with a passkey or security key.',
        keywords: 'passkey webauthn fido yubikey login sso',
      },
      {
        name: 'publickey-credentials-create',
        api: 'navigator.credentials.create({ publicKey })',
        description: 'WebAuthn registration: enrolling a new passkey or security key.',
        keywords: 'passkey webauthn fido register enroll',
      },
      {
        name: 'identity-credentials-get',
        api: 'navigator.credentials.get({ identity })',
        description: 'FedCM — federated "Sign in with…" flows without third-party cookies.',
        keywords: 'fedcm sso oauth sign in with google',
      },
      {
        name: 'otp-credentials',
        api: 'navigator.credentials.get({ otp })',
        description: 'WebOTP: reading a one-time code straight out of an incoming SMS.',
        status: 'chromium',
        keywords: 'sms 2fa mfa one time code webotp',
      },
      {
        name: 'digital-credentials-get',
        api: 'navigator.credentials.get({ digital })',
        description: 'Wallet-held credentials such as a mobile driving licence or an age proof.',
        status: 'experimental',
        keywords: 'wallet mdoc mdl age verification identity',
      },
      {
        name: 'autofill',
        api: 'Browser form autofill',
        description: 'Whether the browser may autofill forms inside the frame.',
        status: 'experimental',
        keywords: 'address card password prefill',
      },
    ],
  },
  {
    title: 'Storage, ads & measurement',
    features: [
      {
        name: 'storage-access',
        api: 'document.requestStorageAccess()',
        description:
          'Unpartitioned cookie access for a third-party frame, after a user gesture. The one most cross-site embeds actually need.',
        keywords: 'third party cookies saa partitioned login',
      },
      {
        name: 'shared-storage',
        api: 'window.sharedStorage',
        description: 'Cross-site storage that can be written freely but only read inside a privacy-preserving worklet.',
        status: 'chromium',
        keywords: 'privacy sandbox worklet cross site',
      },
      {
        name: 'shared-storage-select-url',
        api: 'sharedStorage.selectURL()',
        description: 'Choosing a URL based on shared-storage data without revealing which one was chosen.',
        status: 'chromium',
        keywords: 'privacy sandbox fenced frame creative',
      },
      {
        name: 'private-aggregation',
        api: 'privateAggregation.contributeToHistogram()',
        description: 'Noisy aggregated cross-site measurement reports.',
        status: 'chromium',
        keywords: 'privacy sandbox measurement histogram',
      },
      {
        name: 'attribution-reporting',
        api: 'attributionsrc, Attribution-Reporting-Eligible',
        description: 'Ad conversion measurement without cross-site identifiers.',
        status: 'chromium',
        keywords: 'privacy sandbox conversion ads tracking',
      },
      {
        name: 'browsing-topics',
        api: 'document.browsingTopics()',
        description: 'Coarse interest topics inferred from browsing history, for ad targeting.',
        status: 'chromium',
        keywords: 'privacy sandbox floc interest ads',
      },
      {
        name: 'join-ad-interest-group',
        api: 'navigator.joinAdInterestGroup()',
        description: 'Adding the browser to a Protected Audience interest group for later remarketing.',
        status: 'chromium',
        keywords: 'privacy sandbox fledge protected audience remarketing',
      },
      {
        name: 'run-ad-auction',
        api: 'navigator.runAdAuction()',
        description: 'Running an on-device Protected Audience ad auction.',
        status: 'chromium',
        keywords: 'privacy sandbox fledge protected audience bidding',
      },
      {
        name: 'private-state-token-issuance',
        api: 'document.hasPrivateToken()',
        description: 'Issuing Private State Tokens — anti-fraud signals that carry no identity.',
        status: 'chromium',
        keywords: 'trust token anti fraud bot',
      },
      {
        name: 'private-state-token-redemption',
        api: 'document.hasRedemptionRecord()',
        description: 'Redeeming Private State Tokens and sending redemption records.',
        status: 'chromium',
        keywords: 'trust token anti fraud bot',
      },
      {
        name: 'interest-cohort',
        api: 'document.interestCohort()',
        description: 'FLoC cohort IDs. The API is gone; the directive survives in opt-out headers.',
        status: 'deprecated',
        keywords: 'floc ads legacy',
      },
    ],
  },
  {
    title: 'Built-in AI',
    features: [
      {
        name: 'language-model',
        api: 'LanguageModel.create()',
        description: 'The Prompt API — the on-device model, run locally.',
        status: 'experimental',
        keywords: 'ai gemini nano prompt llm',
      },
      {
        name: 'summarizer',
        api: 'Summarizer.create()',
        description: 'On-device summarization.',
        status: 'experimental',
        keywords: 'ai summary tldr',
      },
      {
        name: 'translator',
        api: 'Translator.create()',
        description: 'On-device translation between languages.',
        status: 'experimental',
        keywords: 'ai translate i18n language',
      },
      {
        name: 'language-detector',
        api: 'LanguageDetector.create()',
        description: 'Detecting which language a piece of text is in.',
        status: 'experimental',
        keywords: 'ai detect language i18n',
      },
      {
        name: 'writer',
        api: 'Writer.create()',
        description: 'On-device draft generation.',
        status: 'experimental',
        keywords: 'ai writing compose draft',
      },
      {
        name: 'rewriter',
        api: 'Rewriter.create()',
        description: 'On-device rewriting — tone, length, formality.',
        status: 'experimental',
        keywords: 'ai writing rephrase tone',
      },
    ],
  },
  {
    title: 'Document behaviour & lifecycle',
    features: [
      {
        name: 'cross-origin-isolated',
        api: 'window.crossOriginIsolated',
        description:
          'Whether the frame may inherit cross-origin isolation, and with it SharedArrayBuffer and precise timers. Needs COOP/COEP on the documents themselves.',
        keywords: 'sharedarraybuffer coop coep wasm threads spectre',
      },
      {
        name: 'execution-while-not-rendered',
        api: 'Frame lifecycle',
        description: 'Whether timers and rAF keep running while the frame is display:none.',
        keywords: 'hidden display none throttling background',
      },
      {
        name: 'execution-while-out-of-viewport',
        api: 'Frame lifecycle',
        description: 'Whether timers and rAF keep running while the frame is scrolled out of view.',
        keywords: 'offscreen scroll throttling background',
      },
      {
        name: 'unload',
        api: "addEventListener('unload')",
        description: 'Whether legacy unload handlers still fire. Being phased out in favour of pagehide.',
        status: 'chromium',
        keywords: 'beforeunload bfcache pagehide',
      },
      {
        name: 'deferred-fetch',
        api: 'fetchLater()',
        description: "The frame's share of the top-level origin's deferred-fetch quota.",
        status: 'experimental',
        keywords: 'beacon analytics fetchlater quota',
      },
      {
        name: 'deferred-fetch-minimal',
        api: 'fetchLater()',
        description: 'The smaller quota shared between all cross-origin subframes.',
        status: 'experimental',
        keywords: 'beacon analytics fetchlater quota',
      },
      {
        name: 'focus-without-user-activation',
        api: 'HTMLElement.focus()',
        description: 'Whether the frame can steal focus without a user gesture.',
        status: 'experimental',
        keywords: 'steal focus scroll jump',
      },
      {
        name: 'navigation-override',
        api: 'CSS spatial navigation',
        description: 'Overriding how sequential and spatial focus navigation moves through the frame.',
        status: 'experimental',
        keywords: 'tab order arrow keys focus',
      },
      {
        name: 'vertical-scroll',
        api: 'Touch scrolling',
        description: 'Whether the frame may block vertical scrolling of the page — the classic ad-frame scroll hijack.',
        status: 'experimental',
        keywords: 'touch scroll hijack ads',
      },
      {
        name: 'monetization',
        api: 'Web Monetization',
        description: 'Web Monetization payment streams.',
        status: 'experimental',
        keywords: 'micropayments interledger',
      },
      {
        name: 'sync-xhr',
        api: 'xhr.open(..., false)',
        description: 'Synchronous XMLHttpRequest, which blocks the main thread.',
        status: 'chromium',
        keywords: 'legacy blocking ajax',
      },
      {
        name: 'document-domain',
        api: 'document.domain = …',
        description: 'Relaxing the origin to a parent domain. Disabled by default in modern Chrome.',
        status: 'deprecated',
        keywords: 'legacy same origin subdomain',
      },
    ],
  },
  {
    title: 'Client hint delegation',
    features: [
      {
        name: 'ch-ua',
        api: 'Sec-CH-UA',
        description: 'The basic user-agent brand list. Sent to frames by default.',
        keywords: 'user agent brand headers',
      },
      { name: 'ch-ua-mobile', api: 'Sec-CH-UA-Mobile', description: 'Whether the device is a phone.' },
      { name: 'ch-ua-platform', api: 'Sec-CH-UA-Platform', description: 'The OS name — Windows, macOS, Android.' },
      {
        name: 'ch-ua-platform-version',
        api: 'Sec-CH-UA-Platform-Version',
        description: 'The OS version.',
      },
      { name: 'ch-ua-arch', api: 'Sec-CH-UA-Arch', description: 'CPU architecture — x86, arm.' },
      { name: 'ch-ua-bitness', api: 'Sec-CH-UA-Bitness', description: 'CPU bitness — 32 or 64.' },
      { name: 'ch-ua-model', api: 'Sec-CH-UA-Model', description: 'The device model, on mobile.' },
      {
        name: 'ch-ua-full-version-list',
        api: 'Sec-CH-UA-Full-Version-List',
        description: 'Full browser version numbers for every brand.',
      },
      {
        name: 'ch-ua-full-version',
        api: 'Sec-CH-UA-Full-Version',
        description: 'The full browser version. Superseded by the full version list.',
        status: 'deprecated',
      },
      {
        name: 'ch-ua-wow64',
        api: 'Sec-CH-UA-WoW64',
        description: 'Whether the browser is a 32-bit build on 64-bit Windows.',
      },
      {
        name: 'ch-ua-high-entropy-values',
        api: 'navigator.userAgentData.getHighEntropyValues()',
        description: 'Reading the high-entropy UA fields from script rather than headers.',
        status: 'experimental',
        keywords: 'fingerprint useragentdata',
      },
      {
        name: 'ch-dpr',
        api: 'Sec-CH-DPR',
        description: 'Device pixel ratio, for serving the right image density.',
        keywords: 'retina density images',
      },
      { name: 'ch-width', api: 'Sec-CH-Width', description: 'The intended display width of a requested image.' },
      {
        name: 'ch-viewport-width',
        api: 'Sec-CH-Viewport-Width',
        description: 'Viewport width in CSS pixels.',
        keywords: 'responsive images',
      },
      { name: 'ch-viewport-height', api: 'Sec-CH-Viewport-Height', description: 'Viewport height in CSS pixels.' },
      {
        name: 'ch-device-memory',
        api: 'Sec-CH-Device-Memory',
        description: 'Approximate device RAM in GiB.',
        keywords: 'ram performance tier',
      },
      {
        name: 'ch-save-data',
        api: 'Save-Data',
        description: 'Whether the user asked for reduced data usage.',
        keywords: 'data saver lite',
      },
      {
        name: 'ch-ect',
        api: 'Sec-CH-ECT',
        description: 'Effective connection type — 4g, 3g, 2g, slow-2g.',
        keywords: 'network speed',
      },
      {
        name: 'ch-rtt',
        api: 'Sec-CH-RTT',
        description: 'Approximate round-trip time in milliseconds.',
        keywords: 'network latency',
      },
      {
        name: 'ch-downlink',
        api: 'Sec-CH-Downlink',
        description: 'Approximate downlink bandwidth in Mbps.',
        keywords: 'network speed',
      },
      {
        name: 'ch-prefers-color-scheme',
        api: 'Sec-CH-Prefers-Color-Scheme',
        description: 'Whether the user prefers dark mode.',
        keywords: 'dark light theme',
      },
      {
        name: 'ch-prefers-reduced-motion',
        api: 'Sec-CH-Prefers-Reduced-Motion',
        description: 'Whether the user asked for reduced motion.',
        keywords: 'accessibility animation a11y',
      },
      {
        name: 'ch-prefers-reduced-transparency',
        api: 'Sec-CH-Prefers-Reduced-Transparency',
        description: 'Whether the user asked for reduced transparency.',
        keywords: 'accessibility a11y',
      },
    ],
  },
]

export const ALLOW_FEATURES: AllowFeature[] = ALLOW_GROUPS.flatMap(group => group.features)

/** Matches a feature against a free-text filter across its name, API, description and keywords. */
export const matchesFeature = (feature: AllowFeature, needle: string): boolean =>
  !needle ||
  `${feature.name} ${feature.api} ${feature.description} ${feature.keywords ?? ''}`.toLowerCase().includes(needle)

/** Allowlist values an `allow` directive can take, in iframe container-policy syntax. */
export const ALLOWLIST_VALUES = [
  { value: '', label: "'src'", title: "Default: only the frame's own origin, as loaded from src." },
  { value: '*', label: '*', title: 'The frame and every origin it navigates to or nests.' },
  { value: "'self'", label: "'self'", title: "This page's origin, when it appears inside the frame." },
  { value: "'none'", label: "'none'", title: 'Nobody — explicitly deny the feature.' },
] as const

/** Splits an `allow` string into its directives, dropping empties. */
export const parseAllow = (allow: string): string[] =>
  allow
    .split(';')
    .map(part => part.trim())
    .filter(Boolean)

export const allowFeatureName = (directive: string): string => directive.split(/\s+/)[0] ?? ''

export const hasAllowFeature = (allow: string, name: string): boolean =>
  parseAllow(allow).some(directive => allowFeatureName(directive) === name)

/** Adds the feature with the given allowlist value, or removes it if it is already there. */
export const toggleAllowFeature = (allow: string, name: string, value: string): string => {
  const directives = parseAllow(allow)
  const next = hasAllowFeature(allow, name)
    ? directives.filter(directive => allowFeatureName(directive) !== name)
    : [...directives, value ? `${name} ${value}` : name]
  return next.join('; ')
}
