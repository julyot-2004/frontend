// src/hooks/useGlobalSound.js
import { useEffect } from 'react'
import { useSound } from './useSound'

/**
 * Attache automatiquement un son "click" et "hover" à TOUS les éléments
 * interactifs de l'application via événement delegation.
 *
 * Éléments ciblés :
 *   - <button>
 *   - <a>
 *   - <select>
 *   - [role="button"]
 *   - [data-sound="click"]  (personnalisé)
 *
 * Exclusions :
 *   - [data-no-sound]       (ignorer le son)
 *   - éléments disabled
 */
export function useGlobalSound() {
  const { play, playThrottled, enabled } = useSound()

  useEffect(() => {
    if (!enabled) return

    const SELECTOR = 'button, a, select, [role="button"], [data-sound="click"]'
    const IGNORE = '[data-no-sound]'

    const handleClick = (e) => {
      const target = e.target.closest(SELECTOR)
      if (!target) return
      if (target.matches(IGNORE)) return
      if (target.disabled) return
      if (target.getAttribute('aria-disabled') === 'true') return

      play('click')
    }

    const handleHover = (e) => {
      const target = e.target.closest(SELECTOR)
      if (!target) return
      if (target.matches(IGNORE)) return
      if (target.disabled) return

      playThrottled('hover', 120)
    }

    // capture: true → intercepter AVANT les autres handlers
    document.addEventListener('click', handleClick, true)
    document.addEventListener('mouseover', handleHover, true)

    return () => {
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('mouseover', handleHover, true)
    }
  }, [play, playThrottled, enabled])
}