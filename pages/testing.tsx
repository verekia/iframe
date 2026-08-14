/**
 * Standalone probe page for iframe embedding tests.
 *
 * SELF-CONTAINED ON PURPOSE — no imports outside react/next, no project CSS, only Tailwind
 * utilities, and every colour is set explicitly so it renders the same whatever the host's global
 * styles are. Copy this one file into any Next.js + Tailwind pages/ directory and it works; it is
 * deployed to manablade.com/iframe-testing so the iframe tester has a genuinely cross-origin target.
 *
 * Every probe reports the raw error name and message, because when a Permissions Policy blocks a
 * call the browser names the offending directive right there in the message.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import Head from 'next/head'

type Any = Record<string, any>

const win = () => window as unknown as Any
const nav = () => navigator as unknown as Any

type Probe = {
  id: string
  /** The allow directive or sandbox token this exercises. */
  directive?: string
  label: string
  /** Opens a permission prompt or a picker, so it is skipped by "Run all". */
  interactive?: boolean
  /** Navigates or otherwise disrupts the page. Never included in "Run all". */
  destructive?: boolean
  run: () => Promise<string>
}

type ProbeGroup = { title: string; probes: Probe[] }

const describeError = (error: unknown): string =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error)

const missing = (what: string): never => {
  throw new Error(`${what} is not available in this browser`)
}

const timeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms)),
  ])

/** Starts a Generic Sensor and waits for one reading, an error event, or a timeout. */
const readSensor = (name: string, fields: string[]): Promise<string> =>
  new Promise((resolve, reject) => {
    const Ctor = win()[name]
    if (!Ctor) return reject(new Error(`${name} is not available in this browser`))
    const sensor = new Ctor({ frequency: 10 })
    const stop = () => {
      try {
        sensor.stop()
      } catch {
        /* already stopped */
      }
    }
    const timer = setTimeout(() => {
      stop()
      reject(new Error('no reading within 3 s — sensor may be absent or blocked silently'))
    }, 3000)
    sensor.addEventListener('reading', () => {
      clearTimeout(timer)
      stop()
      resolve(fields.map(field => `${field}=${sensor[field]}`).join(' '))
    })
    sensor.addEventListener('error', (event: Any) => {
      clearTimeout(timer)
      stop()
      reject(event.error ?? new Error('sensor error'))
    })
    sensor.start()
  })

/** A muted canvas-backed video, so Picture-in-Picture has real frames without shipping a media file. */
const canvasVideo = async (): Promise<HTMLVideoElement> => {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 180
  const context = canvas.getContext('2d')
  if (!context) return missing('canvas 2d context')
  context.fillStyle = '#4488ff'
  context.fillRect(0, 0, 320, 180)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.srcObject = (canvas as Any).captureStream(10)
  await video.play()
  return video
}

const SILENT_WAV =
  'data:audio/wav;base64,UklGRjIAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAAABmYWN0BAAAAAAAAABkYXRhAAAAAA=='

const randomChallenge = () => {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return bytes
}

const GROUPS: ProbeGroup[] = [
  {
    title: 'Media & capture',
    probes: [
      {
        id: 'camera',
        directive: 'camera',
        label: 'getUserMedia({ video })',
        interactive: true,
        run: async () => {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true })
          const labels = stream.getVideoTracks().map(track => track.label || '(unnamed)')
          stream.getTracks().forEach(track => track.stop())
          return `got ${labels.length} video track(s): ${labels.join(', ')}`
        },
      },
      {
        id: 'microphone',
        directive: 'microphone',
        label: 'getUserMedia({ audio })',
        interactive: true,
        run: async () => {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
          const labels = stream.getAudioTracks().map(track => track.label || '(unnamed)')
          stream.getTracks().forEach(track => track.stop())
          return `got ${labels.length} audio track(s): ${labels.join(', ')}`
        },
      },
      {
        id: 'display-capture',
        directive: 'display-capture',
        label: 'getDisplayMedia()',
        interactive: true,
        run: async () => {
          const stream = await navigator.mediaDevices.getDisplayMedia({ video: true })
          const label = stream.getVideoTracks()[0]?.label ?? '(unnamed)'
          stream.getTracks().forEach(track => track.stop())
          return `capturing ${label}`
        },
      },
      {
        id: 'enumerate-devices',
        directive: 'camera / microphone',
        label: 'enumerateDevices()',
        run: async () => {
          const devices = await navigator.mediaDevices.enumerateDevices()
          const named = devices.filter(device => device.label).length
          return `${devices.length} device(s), ${named} with labels (labels need granted permission)`
        },
      },
      {
        id: 'autoplay',
        directive: 'autoplay',
        label: 'audio.play() — click counts as a gesture, see the banner for the ungestured result',
        run: async () => {
          const audio = new Audio(SILENT_WAV)
          await audio.play()
          audio.pause()
          return 'play() resolved'
        },
      },
      {
        id: 'encrypted-media',
        directive: 'encrypted-media',
        label: 'requestMediaKeySystemAccess(org.w3.clearkey)',
        run: async () => {
          const access = await navigator.requestMediaKeySystemAccess('org.w3.clearkey', [
            {
              initDataTypes: ['webm'],
              videoCapabilities: [{ contentType: 'video/webm; codecs="vp8"' }],
            },
          ])
          return `access to ${access.keySystem}`
        },
      },
      {
        id: 'fullscreen',
        directive: 'fullscreen',
        label: 'documentElement.requestFullscreen()',
        interactive: true,
        run: async () => {
          await document.documentElement.requestFullscreen()
          await new Promise(resolve => setTimeout(resolve, 600))
          await document.exitFullscreen()
          return 'entered and exited fullscreen'
        },
      },
      {
        id: 'picture-in-picture',
        directive: 'picture-in-picture',
        label: 'video.requestPictureInPicture()',
        interactive: true,
        run: async () => {
          const video = await canvasVideo()
          await (video as Any).requestPictureInPicture()
          await new Promise(resolve => setTimeout(resolve, 600))
          await (document as Any).exitPictureInPicture()
          return 'entered and exited PiP'
        },
      },
      {
        id: 'speaker-selection',
        directive: 'speaker-selection',
        label: 'mediaDevices.selectAudioOutput()',
        interactive: true,
        run: async () => {
          const device = await (navigator.mediaDevices as Any).selectAudioOutput?.()
          if (!device) return missing('selectAudioOutput()')
          return `selected ${device.label || device.deviceId}`
        },
      },
      {
        id: 'web-share',
        directive: 'web-share',
        label: 'navigator.share()',
        interactive: true,
        run: async () => {
          if (!navigator.share) return missing('navigator.share()')
          await navigator.share({ title: 'iframe testing', text: 'Shared from an embedded frame', url: location.href })
          return 'share sheet completed'
        },
      },
      {
        id: 'mediasession',
        directive: 'mediasession',
        label: 'mediaSession.metadata + setActionHandler',
        run: async () => {
          const session = nav().mediaSession
          if (!session) return missing('navigator.mediaSession')
          session.metadata = new (win().MediaMetadata)({ title: 'iframe testing', artist: 'probe' })
          session.setActionHandler('play', () => {})
          return `metadata set to “${session.metadata?.title}”`
        },
      },
      {
        id: 'all-screens-capture',
        directive: 'all-screens-capture',
        label: 'getAllScreensMedia()',
        interactive: true,
        run: async () => {
          const fn = (navigator.mediaDevices as Any).getAllScreensMedia
          if (!fn) return missing('getAllScreensMedia()')
          const streams = await fn.call(navigator.mediaDevices)
          const list: Any[] = Array.isArray(streams) ? streams : [streams]
          list.forEach(stream => stream.getTracks?.().forEach((track: Any) => track.stop()))
          return `captured ${list.length} screen(s)`
        },
      },
      {
        id: 'on-device-speech-recognition',
        directive: 'on-device-speech-recognition',
        label: 'SpeechRecognition.availableOnDevice()',
        run: async () => {
          const recognition = win().SpeechRecognition ?? win().webkitSpeechRecognition
          if (!recognition?.availableOnDevice) return missing('SpeechRecognition.availableOnDevice()')
          return `availability: ${await recognition.availableOnDevice('en-US')}`
        },
      },
    ],
  },
  {
    title: 'Sensors & hardware',
    probes: [
      {
        id: 'accelerometer',
        directive: 'accelerometer',
        label: 'new Accelerometer()',
        run: () => readSensor('Accelerometer', ['x', 'y', 'z']),
      },
      {
        id: 'gyroscope',
        directive: 'gyroscope',
        label: 'new Gyroscope()',
        run: () => readSensor('Gyroscope', ['x', 'y', 'z']),
      },
      {
        id: 'magnetometer',
        directive: 'magnetometer',
        label: 'new Magnetometer()',
        run: () => readSensor('Magnetometer', ['x', 'y', 'z']),
      },
      {
        id: 'ambient-light-sensor',
        directive: 'ambient-light-sensor',
        label: 'new AmbientLightSensor()',
        run: () => readSensor('AmbientLightSensor', ['illuminance']),
      },
      {
        id: 'devicemotion',
        directive: 'accelerometer / gyroscope',
        label: "addEventListener('devicemotion')",
        run: () =>
          new Promise((resolve, reject) => {
            const handler = (event: DeviceMotionEvent) => {
              window.removeEventListener('devicemotion', handler)
              clearTimeout(timer)
              resolve(`acceleration x=${event.acceleration?.x ?? 'null'}`)
            }
            const timer = setTimeout(() => {
              window.removeEventListener('devicemotion', handler)
              reject(new Error('no devicemotion event within 3 s (desktops rarely fire this)'))
            }, 3000)
            window.addEventListener('devicemotion', handler)
          }),
      },
      {
        id: 'compute-pressure',
        directive: 'compute-pressure',
        label: "new PressureObserver().observe('cpu')",
        run: async () => {
          const Observer = win().PressureObserver
          if (!Observer) return missing('PressureObserver')
          const observer = new Observer(() => {})
          await observer.observe('cpu')
          observer.disconnect()
          return 'observing cpu pressure'
        },
      },
      {
        id: 'gamepad',
        directive: 'gamepad',
        label: 'navigator.getGamepads()',
        run: async () => {
          const pads = [...navigator.getGamepads()].filter(Boolean)
          return `${pads.length} gamepad(s) visible — an empty list may mean blocked or just nothing plugged in`
        },
      },
      {
        id: 'hid',
        directive: 'hid',
        label: 'navigator.hid.requestDevice()',
        interactive: true,
        run: async () => {
          if (!nav().hid) return missing('navigator.hid')
          const devices = await nav().hid.requestDevice({ filters: [] })
          return `picked ${devices.length} device(s)`
        },
      },
      {
        id: 'serial',
        directive: 'serial',
        label: 'navigator.serial.requestPort()',
        interactive: true,
        run: async () => {
          if (!nav().serial) return missing('navigator.serial')
          await nav().serial.requestPort()
          return 'port selected'
        },
      },
      {
        id: 'usb',
        directive: 'usb',
        label: 'navigator.usb.requestDevice()',
        interactive: true,
        run: async () => {
          if (!nav().usb) return missing('navigator.usb')
          const device = await nav().usb.requestDevice({ filters: [] })
          return `picked ${device.productName ?? 'device'}`
        },
      },
      {
        id: 'bluetooth',
        directive: 'bluetooth',
        label: 'navigator.bluetooth.requestDevice()',
        interactive: true,
        run: async () => {
          if (!nav().bluetooth) return missing('navigator.bluetooth')
          const device = await nav().bluetooth.requestDevice({ acceptAllDevices: true })
          return `picked ${device.name ?? device.id}`
        },
      },
      {
        id: 'midi',
        directive: 'midi',
        label: 'requestMIDIAccess()',
        interactive: true,
        run: async () => {
          const access = await nav().requestMIDIAccess({ sysex: false })
          return `${access.inputs.size} input(s), ${access.outputs.size} output(s)`
        },
      },
      {
        id: 'smart-card',
        directive: 'smart-card',
        label: 'navigator.smartCard.establishContext()',
        interactive: true,
        run: async () => {
          if (!nav().smartCard) return missing('navigator.smartCard')
          await nav().smartCard.establishContext()
          return 'context established'
        },
      },
      {
        id: 'xr-spatial-tracking',
        directive: 'xr-spatial-tracking',
        label: "navigator.xr.requestSession('inline')",
        run: async () => {
          if (!nav().xr) return missing('navigator.xr')
          const session = await nav().xr.requestSession('inline')
          await session.end()
          return 'inline session created'
        },
      },
      {
        id: 'battery',
        directive: 'battery',
        label: 'navigator.getBattery()',
        run: async () => {
          if (!nav().getBattery) return missing('navigator.getBattery()')
          const battery = await nav().getBattery()
          return `level ${Math.round(battery.level * 100)}%, charging: ${battery.charging}`
        },
      },
    ],
  },
  {
    title: 'Device & environment',
    probes: [
      {
        id: 'geolocation',
        directive: 'geolocation',
        label: 'geolocation.getCurrentPosition()',
        interactive: true,
        run: () =>
          new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              position =>
                resolve(`lat ${position.coords.latitude.toFixed(3)}, lon ${position.coords.longitude.toFixed(3)}`),
              error => reject(new Error(`GeolocationPositionError ${error.code}: ${error.message}`)),
              { timeout: 8000 },
            )
          }),
      },
      {
        id: 'screen-wake-lock',
        directive: 'screen-wake-lock',
        label: "wakeLock.request('screen')",
        run: async () => {
          if (!nav().wakeLock) return missing('navigator.wakeLock')
          const lock = await nav().wakeLock.request('screen')
          await lock.release()
          return 'acquired and released'
        },
      },
      {
        id: 'idle-detection',
        directive: 'idle-detection',
        label: 'IdleDetector.requestPermission()',
        interactive: true,
        run: async () => {
          const Detector = win().IdleDetector
          if (!Detector) return missing('IdleDetector')
          const permission = await Detector.requestPermission()
          if (permission !== 'granted') throw new Error(`permission ${permission}`)
          const detector = new Detector()
          await detector.start({ threshold: 60_000 })
          return `user state: ${detector.userState}, screen: ${detector.screenState}`
        },
      },
      {
        id: 'keyboard-map',
        directive: 'keyboard-map',
        label: 'navigator.keyboard.getLayoutMap()',
        run: async () => {
          if (!nav().keyboard) return missing('navigator.keyboard')
          const map = await nav().keyboard.getLayoutMap()
          return `KeyW maps to “${map.get('KeyW') ?? '?'}”, ${map.size} keys`
        },
      },
      {
        id: 'local-fonts',
        directive: 'local-fonts',
        label: 'queryLocalFonts()',
        interactive: true,
        run: async () => {
          if (!win().queryLocalFonts) return missing('queryLocalFonts()')
          const fonts = await win().queryLocalFonts()
          return `${fonts.length} local fonts`
        },
      },
      {
        id: 'window-management',
        directive: 'window-management',
        label: 'getScreenDetails()',
        interactive: true,
        run: async () => {
          if (!win().getScreenDetails) return missing('getScreenDetails()')
          const details = await win().getScreenDetails()
          return `${details.screens.length} screen(s)`
        },
      },
      {
        id: 'clipboard-write',
        directive: 'clipboard-write',
        label: 'clipboard.writeText()',
        run: async () => {
          await navigator.clipboard.writeText(`iframe testing ${new Date().toISOString()}`)
          return 'written to clipboard'
        },
      },
      {
        id: 'clipboard-read',
        directive: 'clipboard-read',
        label: 'clipboard.readText()',
        interactive: true,
        run: async () => {
          const text = await navigator.clipboard.readText()
          return `read ${text.length} chars: “${text.slice(0, 40)}”`
        },
      },
      {
        id: 'aria-notify',
        directive: 'aria-notify',
        label: 'element.ariaNotify()',
        run: async () => {
          const element = document.body as Any
          if (!element.ariaNotify) return missing('ariaNotify()')
          element.ariaNotify('iframe testing announcement')
          return 'announcement queued'
        },
      },
      {
        id: 'local-network-access',
        directive: 'local-network-access',
        label: 'fetch("http://127.0.0.1:1/")',
        run: async () => {
          await fetch('http://127.0.0.1:1/', { mode: 'no-cors', signal: AbortSignal.timeout(2500) })
          return 'request completed (a refused connection also lands here)'
        },
      },
    ],
  },
  {
    title: 'Identity, payments & credentials',
    probes: [
      {
        id: 'payment',
        directive: 'payment',
        label: 'new PaymentRequest() + canMakePayment()',
        run: async () => {
          const request = new (win().PaymentRequest)([{ supportedMethods: 'https://google.com/pay' }], {
            total: { label: 'Test', amount: { currency: 'USD', value: '0.01' } },
          })
          return `constructed, canMakePayment: ${await request.canMakePayment()}`
        },
      },
      {
        id: 'publickey-credentials-get',
        directive: 'publickey-credentials-get',
        label: 'credentials.get({ publicKey })',
        interactive: true,
        run: async () => {
          const credential = await navigator.credentials.get({
            publicKey: { challenge: randomChallenge(), timeout: 15_000, userVerification: 'discouraged' },
          })
          return `got credential ${credential?.id ?? '(none)'}`
        },
      },
      {
        id: 'publickey-credentials-create',
        directive: 'publickey-credentials-create',
        label: 'credentials.create({ publicKey })',
        interactive: true,
        run: async () => {
          const credential = await navigator.credentials.create({
            publicKey: {
              challenge: randomChallenge(),
              rp: { name: 'iframe testing' },
              user: { id: randomChallenge(), name: 'probe', displayName: 'probe' },
              pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
              timeout: 15_000,
            },
          })
          return `created credential ${credential?.id ?? '(none)'}`
        },
      },
      {
        id: 'identity-credentials-get',
        directive: 'identity-credentials-get',
        label: 'credentials.get({ identity }) — FedCM',
        interactive: true,
        run: async () => {
          const credential = await (navigator.credentials as Any).get({
            identity: { providers: [{ configURL: 'https://example.com/fedcm.json', clientId: 'probe' }] },
          })
          return `got ${credential?.type ?? 'credential'} (a provider error here still means the directive allowed the call)`
        },
      },
      {
        id: 'otp-credentials',
        directive: 'otp-credentials',
        label: 'credentials.get({ otp })',
        interactive: true,
        run: async () => {
          const credential = await (navigator.credentials as Any).get({
            otp: { transport: ['sms'] },
            signal: AbortSignal.timeout(8000),
          })
          return `got code ${credential?.code ?? '(none)'}`
        },
      },
      {
        id: 'digital-credentials-get',
        directive: 'digital-credentials-get',
        label: 'credentials.get({ digital })',
        interactive: true,
        run: async () => {
          const credential = await (navigator.credentials as Any).get({ digital: { requests: [] } })
          return `got ${credential?.type ?? 'credential'}`
        },
      },
    ],
  },
  {
    title: 'Storage, ads & measurement',
    probes: [
      {
        id: 'has-storage-access',
        directive: 'storage-access',
        label: 'document.hasStorageAccess()',
        run: async () => `hasStorageAccess: ${await (document as Any).hasStorageAccess()}`,
      },
      {
        id: 'storage-access',
        directive: 'storage-access',
        label: 'document.requestStorageAccess()',
        interactive: true,
        run: async () => {
          await (document as Any).requestStorageAccess()
          return 'storage access granted'
        },
      },
      {
        id: 'cookies',
        label: 'document.cookie write + read back',
        run: async () => {
          document.cookie = 'iframe_probe=1; SameSite=None; Secure; path=/'
          const stored = document.cookie.includes('iframe_probe=1')
          if (!stored) throw new Error('cookie did not stick — third-party cookies are likely blocked')
          return `cookie stored, ${document.cookie.split(';').length} cookie(s) readable`
        },
      },
      {
        id: 'localstorage',
        label: 'localStorage read/write',
        run: async () => {
          localStorage.setItem('iframe_probe', '1')
          const value = localStorage.getItem('iframe_probe')
          localStorage.removeItem('iframe_probe')
          return `localStorage works, read back ${value}`
        },
      },
      {
        id: 'indexeddb',
        label: 'indexedDB.open()',
        run: () =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open('iframe_probe', 1)
            request.addEventListener('success', () => {
              request.result.close()
              indexedDB.deleteDatabase('iframe_probe')
              resolve('database opened')
            })
            request.addEventListener('error', () => reject(request.error ?? new Error('open failed')))
            request.addEventListener('blocked', () => reject(new Error('open blocked')))
          }),
      },
      {
        id: 'shared-storage',
        directive: 'shared-storage',
        label: 'sharedStorage.set()',
        run: async () => {
          if (!win().sharedStorage) return missing('window.sharedStorage')
          await win().sharedStorage.set('probe', '1')
          return 'value written'
        },
      },
      {
        id: 'browsing-topics',
        directive: 'browsing-topics',
        label: 'document.browsingTopics()',
        run: async () => {
          if (!(document as Any).browsingTopics) return missing('document.browsingTopics()')
          const topics = await (document as Any).browsingTopics()
          return `${topics.length} topic(s)`
        },
      },
      {
        id: 'join-ad-interest-group',
        directive: 'join-ad-interest-group',
        label: 'navigator.joinAdInterestGroup()',
        run: async () => {
          if (!nav().joinAdInterestGroup) return missing('navigator.joinAdInterestGroup()')
          await nav().joinAdInterestGroup({ owner: location.origin, name: 'probe' }, 3600)
          return 'joined interest group'
        },
      },
      {
        id: 'run-ad-auction',
        directive: 'run-ad-auction',
        label: 'navigator.runAdAuction()',
        run: async () => {
          if (!nav().runAdAuction) return missing('navigator.runAdAuction()')
          await nav().runAdAuction({ seller: location.origin, decisionLogicURL: `${location.origin}/decision.js` })
          return 'auction ran (a config error here still means the directive allowed the call)'
        },
      },
      {
        id: 'private-state-token',
        directive: 'private-state-token-redemption',
        label: 'document.hasPrivateToken()',
        run: async () => {
          if (!(document as Any).hasPrivateToken) return missing('document.hasPrivateToken()')
          return `hasPrivateToken: ${await (document as Any).hasPrivateToken('https://issuer.example')}`
        },
      },
      {
        id: 'attribution-reporting',
        directive: 'attribution-reporting',
        label: 'img.attributionSrc support',
        run: async () => {
          if (!('attributionSrc' in HTMLImageElement.prototype)) return missing('HTMLImageElement.attributionSrc')
          return 'attributionSrc exists — a blocked registration only shows up as a console warning'
        },
      },
    ],
  },
  {
    title: 'Built-in AI',
    probes: [
      {
        id: 'language-model',
        directive: 'language-model',
        label: 'LanguageModel.availability()',
        run: async () => {
          if (!win().LanguageModel) return missing('LanguageModel')
          return `availability: ${await win().LanguageModel.availability()}`
        },
      },
      {
        id: 'summarizer',
        directive: 'summarizer',
        label: 'Summarizer.availability()',
        run: async () => {
          if (!win().Summarizer) return missing('Summarizer')
          return `availability: ${await win().Summarizer.availability()}`
        },
      },
      {
        id: 'translator',
        directive: 'translator',
        label: 'Translator.availability()',
        run: async () => {
          if (!win().Translator) return missing('Translator')
          return `availability: ${await win().Translator.availability({ sourceLanguage: 'en', targetLanguage: 'fr' })}`
        },
      },
      {
        id: 'language-detector',
        directive: 'language-detector',
        label: 'LanguageDetector.availability()',
        run: async () => {
          if (!win().LanguageDetector) return missing('LanguageDetector')
          return `availability: ${await win().LanguageDetector.availability()}`
        },
      },
    ],
  },
  {
    title: 'Document behaviour',
    probes: [
      {
        id: 'cross-origin-isolated',
        directive: 'cross-origin-isolated',
        label: 'crossOriginIsolated + new SharedArrayBuffer(8)',
        run: async () => {
          if (!win().SharedArrayBuffer) return missing('SharedArrayBuffer')
          const buffer = new (win().SharedArrayBuffer)(8)
          return `crossOriginIsolated=${window.crossOriginIsolated}, allocated ${buffer.byteLength} bytes`
        },
      },
      {
        id: 'sync-xhr',
        directive: 'sync-xhr',
        label: 'synchronous XMLHttpRequest',
        run: async () => {
          const request = new XMLHttpRequest()
          request.open('HEAD', location.href, false)
          request.send()
          return `completed with status ${request.status}`
        },
      },
      {
        id: 'document-domain',
        directive: 'document-domain',
        label: 'document.domain = document.domain',
        run: async () => {
          const current = document.domain
          document.domain = current
          return `set to “${current}”`
        },
      },
      {
        id: 'deferred-fetch',
        directive: 'deferred-fetch',
        label: 'fetchLater()',
        run: async () => {
          if (!win().fetchLater) return missing('fetchLater()')
          const result = win().fetchLater(location.href, { activateAfter: 600_000 })
          return `queued, activated=${result?.activated}`
        },
      },
      {
        id: 'high-entropy-ua',
        directive: 'ch-ua-high-entropy-values',
        label: 'userAgentData.getHighEntropyValues()',
        run: async () => {
          if (!nav().userAgentData) return missing('navigator.userAgentData')
          const values = await nav().userAgentData.getHighEntropyValues(['platformVersion', 'model', 'architecture'])
          return `platformVersion=${values.platformVersion || '(empty)'} architecture=${values.architecture || '(empty)'}`
        },
      },
      {
        id: 'notifications',
        label: 'Notification.requestPermission()',
        interactive: true,
        run: async () => {
          if (!win().Notification) return missing('Notification')
          return `permission: ${await win().Notification.requestPermission()}`
        },
      },
    ],
  },
  {
    title: 'Sandbox & embedding',
    probes: [
      {
        id: 'scripts',
        directive: 'allow-scripts',
        label: 'JavaScript is running',
        run: async () => 'this page executed script, so allow-scripts is in effect',
      },
      {
        id: 'same-origin',
        directive: 'allow-same-origin',
        label: 'origin is not opaque',
        run: async () => {
          if (location.origin === 'null' || (window as Any).origin === 'null') {
            throw new Error('origin is opaque — sandboxed without allow-same-origin')
          }
          return `origin is ${location.origin}`
        },
      },
      {
        id: 'parent-access',
        label: 'read window.parent.location.href',
        run: async () => {
          if (window.parent === window) return 'not embedded — no parent to read'
          return `parent is ${window.parent.location.href} (readable, so same-origin)`
        },
      },
      {
        id: 'modals',
        directive: 'allow-modals',
        label: 'window.alert()',
        interactive: true,
        run: async () => {
          alert('Modal from the embedded frame. Close me.')
          return 'alert() returned — modals are allowed'
        },
      },
      {
        id: 'popups',
        directive: 'allow-popups',
        label: 'window.open()',
        interactive: true,
        run: async () => {
          const popup = window.open('about:blank', '_blank', 'width=420,height=320')
          if (!popup) throw new Error('window.open() returned null — popups are blocked')
          popup.document.write('<p style="font:14px sans-serif">Popup from the embedded frame.</p>')
          setTimeout(() => popup.close(), 2500)
          return 'popup opened, closing in 2.5 s'
        },
      },
      {
        id: 'downloads',
        directive: 'allow-downloads',
        label: 'anchor[download] click',
        interactive: true,
        run: async () => {
          const blob = new Blob(['iframe testing download'], { type: 'text/plain' })
          const anchor = document.createElement('a')
          anchor.href = URL.createObjectURL(blob)
          anchor.download = 'iframe-testing.txt'
          document.body.append(anchor)
          anchor.click()
          anchor.remove()
          setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
          return 'download triggered — blocked downloads only show in the console'
        },
      },
      {
        id: 'forms',
        directive: 'allow-forms',
        label: 'form.submit() into a hidden target',
        run: async () => {
          const frame = document.createElement('iframe')
          frame.name = 'probe_form_target'
          frame.style.display = 'none'
          document.body.append(frame)
          const form = document.createElement('form')
          form.method = 'GET'
          form.action = location.href
          form.target = 'probe_form_target'
          document.body.append(form)
          form.submit()
          setTimeout(() => {
            form.remove()
            frame.remove()
          }, 2000)
          return 'submit() did not throw — blocked submissions only show in the console'
        },
      },
      {
        id: 'pointer-lock',
        directive: 'allow-pointer-lock',
        label: 'requestPointerLock()',
        interactive: true,
        run: async () => {
          await (document.body as Any).requestPointerLock()
          setTimeout(() => document.exitPointerLock(), 1200)
          return 'pointer locked, releasing shortly'
        },
      },
      {
        id: 'orientation-lock',
        directive: 'allow-orientation-lock',
        label: 'screen.orientation.lock()',
        run: async () => {
          await (screen.orientation as Any).lock('portrait-primary')
          screen.orientation.unlock()
          return 'orientation locked and unlocked'
        },
      },
      {
        id: 'presentation',
        directive: 'allow-presentation',
        label: 'new PresentationRequest().start()',
        interactive: true,
        run: async () => {
          const Request = win().PresentationRequest
          if (!Request) return missing('PresentationRequest')
          const connection = await new Request([location.href]).start()
          return `connection ${connection.id}`
        },
      },
      {
        id: 'top-navigation',
        directive: 'allow-top-navigation',
        label: 'navigate the top page ⚠ leaves the tester (use Back to return)',
        destructive: true,
        run: async () => {
          if (window.top === window) throw new Error('not embedded — nothing to navigate')
          window.top!.location.href = location.href
          await new Promise(resolve => setTimeout(resolve, 1500))
          return 'assignment did not throw — if the top page did not move, it was blocked silently'
        },
      },
    ],
  },
]

const ALL_PROBES = GROUPS.flatMap(group => group.probes)

type Result = { status: 'running' | 'ok' | 'error'; message: string }

type ContextInfo = { label: string; value: string }[]

const TestingPage = () => {
  const [results, setResults] = useState<Record<string, Result>>({})
  const [context, setContext] = useState<ContextInfo>([])
  const [allowed, setAllowed] = useState<string[] | null>(null)
  const [ungestured, setUngestured] = useState('checking…')
  const [filter, setFilter] = useState('')
  const busy = useRef(false)

  useEffect(() => {
    const info: ContextInfo = [
      ['Embedded', String(window.self !== window.top)],
      ['URL', location.href],
      ['Origin', location.origin],
      ['Referrer', document.referrer || '(none — referrerpolicy may have stripped it)'],
      ['Secure context', String(window.isSecureContext)],
      ['Cross-origin isolated', String(window.crossOriginIsolated)],
      ['Cookies enabled', String(navigator.cookieEnabled)],
      ['User agent', navigator.userAgent],
    ].map(([label, value]) => ({ label, value }))
    setContext(info)

    const policy = (document as Any).featurePolicy ?? (document as Any).permissionsPolicy
    if (policy?.allowedFeatures) {
      try {
        const features: string[] = [...policy.allowedFeatures()]
        setAllowed(features.toSorted())
      } catch {
        setAllowed(null)
      }
    }

    // No click has happened yet, so this is the real autoplay test.
    const audio = new Audio(SILENT_WAV)
    audio
      .play()
      .then(() => {
        audio.pause()
        setUngestured('allowed — audio played with no user gesture')
      })
      .catch(error => setUngestured(`blocked — ${describeError(error)}`))
  }, [])

  const runProbe = useCallback(async (probe: Probe) => {
    setResults(current => ({ ...current, [probe.id]: { status: 'running', message: 'running…' } }))
    try {
      const message = await timeout(probe.run(), 30_000)
      setResults(current => ({ ...current, [probe.id]: { status: 'ok', message } }))
    } catch (error) {
      setResults(current => ({ ...current, [probe.id]: { status: 'error', message: describeError(error) } }))
    }
  }, [])

  const runMany = useCallback(
    async (probes: Probe[]) => {
      if (busy.current) return
      busy.current = true
      for (const candidate of probes.filter(item => !item.interactive && !item.destructive)) {
        await runProbe(candidate)
      }
      busy.current = false
    },
    [runProbe],
  )

  const needle = filter.trim().toLowerCase()
  const groups = GROUPS.map(group => ({
    title: group.title,
    probes: group.probes.filter(
      probe =>
        !needle || `${probe.id} ${probe.directive ?? ''} ${probe.label} ${group.title}`.toLowerCase().includes(needle),
    ),
  })).filter(group => group.probes.length)

  return (
    <>
      <Head>
        <title>Iframe API testing page</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="min-h-screen bg-neutral-900 p-4 font-sans text-sm text-neutral-100">
        <header className="mb-4">
          <h1 className="text-lg font-semibold text-white">Iframe API testing page</h1>
          <p className="mt-1 max-w-4xl text-neutral-400">
            Every button calls one browser API and reports the raw result. When a Permissions Policy blocks a call the
            browser usually names the directive in the error message, so read the red text carefully. Embed this page
            cross-origin and toggle <code className="text-sky-300">allow</code> and{' '}
            <code className="text-sky-300">sandbox</code> to see what changes.
          </p>
        </header>

        <section className="mb-4 grid gap-3 lg:grid-cols-2">
          <div className="rounded border border-neutral-700 bg-neutral-800 p-3">
            <h2 className="mb-2 font-semibold text-white">Frame context</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
              {context.map(item => (
                <div key={item.label} className="contents">
                  <dt className="text-neutral-400">{item.label}</dt>
                  <dd className="font-mono break-all text-neutral-200">{item.value}</dd>
                </div>
              ))}
              <dt className="text-neutral-400">Autoplay without a gesture</dt>
              <dd className="font-mono break-all text-neutral-200">{ungestured}</dd>
            </dl>
          </div>
          <div className="rounded border border-neutral-700 bg-neutral-800 p-3">
            <h2 className="mb-2 font-semibold text-white">
              Features enabled in this frame{' '}
              <span className="font-normal text-neutral-500">document.featurePolicy.allowedFeatures()</span>
            </h2>
            {allowed ? (
              <div className="flex max-h-40 flex-wrap gap-1 overflow-y-auto">
                {allowed.map(feature => (
                  <span
                    key={feature}
                    className="rounded border border-emerald-800 px-1 font-mono text-xs text-emerald-300"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-400">
                Not exposed by this browser — only Chromium implements featurePolicy.allowedFeatures().
              </p>
            )}
          </div>
        </section>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={filter}
            onChange={event => setFilter(event.target.value)}
            placeholder="Filter probes…"
            className="min-w-56 flex-1 rounded border border-neutral-600 bg-neutral-900 px-2 py-1 text-neutral-100"
          />
          <button
            type="button"
            onClick={() => runMany(ALL_PROBES)}
            className="rounded border border-neutral-600 bg-neutral-800 px-3 py-1 text-neutral-100 hover:bg-neutral-700"
          >
            Run all non-interactive
          </button>
          <button
            type="button"
            onClick={() => setResults({})}
            className="rounded border border-neutral-600 bg-neutral-800 px-3 py-1 text-neutral-100 hover:bg-neutral-700"
          >
            Clear results
          </button>
          <span className="text-xs text-neutral-500">
            Interactive probes open a permission prompt or picker, so they are skipped by “Run all”.
          </span>
        </div>

        {groups.map(group => (
          <section key={group.title} className="mb-4">
            <div className="mb-2 flex items-center gap-2">
              <h2 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">{group.title}</h2>
              <button
                type="button"
                onClick={() => runMany(group.probes)}
                className="rounded border border-neutral-700 px-2 py-0.5 text-xs text-neutral-300 hover:bg-neutral-800"
              >
                Run group
              </button>
            </div>
            <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
              {group.probes.map(probe => {
                const result = results[probe.id]
                return (
                  <li
                    key={probe.id}
                    className="flex flex-col gap-1 rounded border border-neutral-700 bg-neutral-800 p-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs text-neutral-100">{probe.label}</span>
                      {probe.directive && (
                        <span className="shrink-0 rounded border border-neutral-600 px-1 font-mono text-[0.65rem] text-neutral-400">
                          {probe.directive}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => runProbe(probe)}
                        className={`rounded border px-2 py-0.5 text-xs ${
                          probe.destructive
                            ? 'border-amber-700 text-amber-300 hover:bg-amber-950'
                            : 'border-neutral-600 text-neutral-200 hover:bg-neutral-700'
                        }`}
                      >
                        Run
                      </button>
                      {probe.interactive && <span className="text-[0.65rem] text-neutral-500">prompts</span>}
                      {probe.destructive && <span className="text-[0.65rem] text-amber-400">disruptive</span>}
                    </div>
                    {result && (
                      <p
                        className={`font-mono text-[0.7rem] break-words ${
                          result.status === 'ok'
                            ? 'text-emerald-400'
                            : result.status === 'error'
                              ? 'text-red-400'
                              : 'text-neutral-400'
                        }`}
                      >
                        {result.message}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

export default TestingPage
