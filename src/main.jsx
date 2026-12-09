import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from '@/context/AuthContext.jsx'
import { ThemeProvider } from '@/context/ThemeContext.jsx'
import { NotificationProvider } from '@/context/NotificationContext.jsx'
import { LanguageProvider } from '@/i18n/LanguageContext.jsx'
import './index.css'


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
     
      refetchOnWindowFocus: false,

    
      refetchOnMount: true,

      
      staleTime: 0,

      
      gcTime: 5 * 60 * 1000,

      retry: 1,
      retryDelay: 1000,
    },
    mutations: {
      retry: 0,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <NotificationProvider>
                <App />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'var(--toast-bg, #fff)',
                      color: 'var(--toast-color, #0f172a)',
                      borderRadius: '12px',
                      border: '1px solid var(--toast-border, #e5e7eb)',
                    },
                  }}
                />
              </NotificationProvider>
            </AuthProvider>
          </QueryClientProvider>
        </ThemeProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
)