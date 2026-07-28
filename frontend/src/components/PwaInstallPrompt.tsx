import { useEffect, useMemo, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  const ua = globalThis.navigator.userAgent.toLowerCase()

  const isIos = useMemo(
    () => /iphone|ipad|ipod/.test(ua),
    [ua],
  )

  useEffect(() => {
    const isStandalone =
      globalThis.window.matchMedia('(display-mode: standalone)').matches ||
      globalThis.navigator.standalone === true

    setIsInstalled(isStandalone)

    const onInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setDismissed(true)
    }

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
      setDismissed(false)
    }

    globalThis.window.addEventListener('appinstalled', onInstalled)
    globalThis.window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)

    return () => {
      globalThis.window.removeEventListener('appinstalled', onInstalled)
      globalThis.window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    }
  }, [])

  if (isInstalled || dismissed) {
    return null
  }

  // Android/Chrome install flow
  if (deferredPrompt) {
    return (
      <div className="fixed bottom-4 left-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 rounded-xl border border-violet-400/30 bg-black/70 p-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/90">Install MoodMesh for a faster, app-like experience.</p>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-md border border-white/20 px-3 py-1.5 text-xs text-white/80 transition hover:bg-white/10"
              onClick={() => setDismissed(true)}
            >
              Later
            </button>
            <button
              type="button"
              className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-violet-500"
              onClick={async () => {
                try {
                  await deferredPrompt.prompt()
                  const choice = await deferredPrompt.userChoice
                  if (choice.outcome === 'accepted') {
                    setIsInstalled(true)
                  }
                } finally {
                  setDeferredPrompt(null)
                  setDismissed(true)
                }
              }}
            >
              Install
            </button>
          </div>
        </div>
      </div>
    )
  }

  // iOS Safari does not fire beforeinstallprompt. Show manual hint.
  if (isIos) {
    return (
      <div className="fixed bottom-4 left-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 rounded-xl border border-cyan-400/30 bg-black/70 p-3 backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs leading-relaxed text-white/90">
            To install on iPhone/iPad: tap Share in Safari, then choose Add to Home Screen.
          </p>
          <button
            type="button"
            className="rounded-md border border-white/20 px-2.5 py-1 text-xs text-white/80 transition hover:bg-white/10"
            onClick={() => setDismissed(true)}
          >
            Close
          </button>
        </div>
      </div>
    )
  }

  return null
}

export default PwaInstallPrompt
