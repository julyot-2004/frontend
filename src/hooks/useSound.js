// src/hooks/useSound.js
import {
    useCallback,
    useEffect,
    useRef,
    useSyncExternalStore,
  } from 'react'
  
  // ═══════════════════════════════════════════════════════════════
  // SINGLETON — State partagé entre tous les composants
  // ═══════════════════════════════════════════════════════════════
  
  const STORAGE_KEY = 'app.sound.enabled'
  
  let audioCtx = null
  let currentEnabled = (() => {
    if (typeof window === 'undefined') return true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw === null ? true : raw === 'true'
    } catch {
      return true
    }
  })()
  
  const listeners = new Set()
  
  function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
  
  function getSnapshot() {
    return currentEnabled
  }
  
  function setEnabledGlobal(value) {
    currentEnabled = value
    try {
      localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l())
  }
  
  // ═══════════════════════════════════════════════════════════════
  // Audio Context Singleton
  // ═══════════════════════════════════════════════════════════════
  
  function getCtx() {
    if (typeof window === 'undefined') return null
  
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return null
      try {
        audioCtx = new Ctx()
      } catch (err) {
        console.warn('❌ AudioContext non disponible:', err)
        return null
      }
    }
  
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {})
    }
  
    return audioCtx
  }
  
  // ═══════════════════════════════════════════════════════════════
  // UNLOCK — Au premier geste utilisateur
  // ═══════════════════════════════════════════════════════════════
  
  let unlocked = false
  
  function unlockAudio() {
    if (unlocked) return
    unlocked = true
  
    const ctx = getCtx()
    if (ctx && ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          // Test silencieux
          try {
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            gain.gain.value = 0.0001
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.001)
          } catch {
            /* ignore */
          }
        })
        .catch(() => {})
    }
  }
  
  if (typeof window !== 'undefined') {
    const events = ['click', 'pointerdown', 'keydown', 'touchstart']
    events.forEach((evt) => {
      window.addEventListener(evt, unlockAudio, { capture: true })
    })
  }
  
  // ═══════════════════════════════════════════════════════════════
  // Tone Player
  // ═══════════════════════════════════════════════════════════════
  
  function playTone({
    frequency = 440,
    duration = 0.08,
    type = 'sine',
    volume = 0.08,
  } = {}) {
    const ctx = getCtx()
    if (!ctx) return
  
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
  
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
  
    osc.type = type
    osc.frequency.setValueAtTime(frequency, ctx.currentTime)
  
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  
    osc.connect(gain)
    gain.connect(ctx.destination)
  
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + duration)
  }
  
  // ═══════════════════════════════════════════════════════════════
  // SONS
  // ═══════════════════════════════════════════════════════════════
  
  export const SOUNDS = {
    hover: () =>
      playTone({ frequency: 880, duration: 0.05, type: 'sine', volume: 0.035 }),
  
    click: () => {
      playTone({ frequency: 660, duration: 0.07, type: 'triangle', volume: 0.08 })
      setTimeout(
        () => playTone({ frequency: 990, duration: 0.06, type: 'sine', volume: 0.055 }),
        45
      )
    },
  
    success: () => {
      playTone({ frequency: 660, duration: 0.09, type: 'sine', volume: 0.08 })
      setTimeout(
        () => playTone({ frequency: 880, duration: 0.1, type: 'sine', volume: 0.08 }),
        80
      )
      setTimeout(
        () => playTone({ frequency: 1320, duration: 0.14, type: 'sine', volume: 0.08 }),
        170
      )
    },
  
    error: () => {
      playTone({ frequency: 320, duration: 0.16, type: 'sawtooth', volume: 0.08 })
      setTimeout(
        () => playTone({ frequency: 220, duration: 0.22, type: 'sawtooth', volume: 0.08 }),
        110
      )
    },
  
    transition: () =>
      playTone({ frequency: 520, duration: 0.15, type: 'sine', volume: 0.05 }),
  
    notify: () => {
      playTone({ frequency: 1200, duration: 0.07, type: 'sine', volume: 0.08 })
      setTimeout(
        () => playTone({ frequency: 1600, duration: 0.09, type: 'sine', volume: 0.08 }),
        70
      )
    },
  }
  
  // ═══════════════════════════════════════════════════════════════
  // HOOK useSound
  // ═══════════════════════════════════════════════════════════════
  
  export function useSound() {
    const enabled = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    const lastHoverRef = useRef(0)
  
    const play = useCallback(
      (name) => {
        if (!enabled) return
        const fn = SOUNDS[name]
        if (fn) fn()
      },
      [enabled]
    )
  
    const playThrottled = useCallback(
      (name, ms = 90) => {
        if (!enabled) return
        const now = Date.now()
        if (now - lastHoverRef.current < ms) return
        lastHoverRef.current = now
        const fn = SOUNDS[name]
        if (fn) fn()
      },
      [enabled]
    )
  
    const toggle = useCallback(() => {
      setEnabledGlobal(!currentEnabled)
    }, [])
  
    return { play, playThrottled, enabled, toggle }
  }
  
  export function useSoundUnlock() {
    useEffect(() => {
      unlockAudio()
    }, [])
  }