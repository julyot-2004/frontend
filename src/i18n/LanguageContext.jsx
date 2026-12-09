import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo,
  } from 'react'
  import { translate, DEFAULT_LANGUAGE, LANGUAGES } from './translations.js'
  
  const LanguageContext = createContext(null)
  
  const STORAGE_KEY = 'app-language'
  
  export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored && LANGUAGES.some((l) => l.code === stored)) {
          return stored
        }
      } catch (e) {
        console.warn('localStorage not available')
      }
  
      // Détecte la langue du navigateur
      const browserLang = navigator.language?.split('-')[0]?.toUpperCase()
      if (browserLang && LANGUAGES.some((l) => l.code === browserLang)) {
        return browserLang
      }
  
      return DEFAULT_LANGUAGE
    })
  
    // Update <html lang="...">
    useEffect(() => {
      document.documentElement.lang = language.toLowerCase()
    }, [language])
  
    const setLanguage = useCallback((code) => {
      if (!LANGUAGES.some((l) => l.code === code)) return
      setLanguageState(code)
      try {
        localStorage.setItem(STORAGE_KEY, code)
      } catch (e) {
        console.warn('localStorage full')
      }
    }, [])
  
    const t = useCallback(
      (key, params = {}) => translate(key, language, params),
      [language]
    )
  
    const currentLanguage = useMemo(
      () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
      [language]
    )
  
    const value = useMemo(
      () => ({
        language,
        setLanguage,
        t,
        currentLanguage,
        languages: LANGUAGES,
      }),
      [language, setLanguage, t, currentLanguage]
    )
  
    return (
      <LanguageContext.Provider value={value}>
        {children}
      </LanguageContext.Provider>
    )
  }
  
  export function useLanguage() {
    const ctx = useContext(LanguageContext)
    if (!ctx) {
      throw new Error('useLanguage must be used within LanguageProvider')
    }
    return ctx
  }