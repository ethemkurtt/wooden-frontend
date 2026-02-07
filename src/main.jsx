import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider, createTheme } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import '@mantine/core/styles.css'
import '@mantine/carousel/styles.css'
import '@mantine/notifications/styles.css'
import './index.css'
import App from './App.jsx'

const theme = createTheme({
  primaryColor: 'wood',
  colors: {
    wood: [
      '#faf5f0',
      '#f5e6d3',
      '#e6cdb0',
      '#d4a574',
      '#c4915a',
      '#b47d40',
      '#8B4513',
      '#6B3410',
      '#4a2408',
      '#2d1605'
    ],
    forest: [
      '#f0fdf4',
      '#dcfce7',
      '#bbf7d0',
      '#86efac',
      '#4ade80',
      '#22c55e',
      '#16a34a',
      '#15803d',
      '#166534',
      '#14532d'
    ]
  },
  fontFamily: '"Work Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  headings: {
    fontFamily: '"Work Sans", sans-serif',
    fontWeight: '600'
  },
  defaultRadius: 'lg',
  cursorType: 'pointer',
  components: {
    Button: {
      defaultProps: {
        radius: 'xl'
      },
      styles: {
        root: {
          fontWeight: 600,
          fontFamily: '"Work Sans", sans-serif',
          letterSpacing: '0.5px',
          transition: 'all 0.3s ease'
        }
      }
    },
    Card: {
      defaultProps: {
        radius: 'lg',
        shadow: 'md'
      },
      styles: {
        root: {
          transition: 'all 0.3s ease'
        }
      }
    },
    Text: {
      styles: {
        root: {
          fontFamily: '"Work Sans", sans-serif'
        }
      }
    },
    Title: {
      styles: {
        root: {
          fontFamily: '"Work Sans", sans-serif'
        }
      }
    },
    TextInput: {
      styles: {
        input: {
          fontFamily: '"Work Sans", sans-serif',
          transition: 'all 0.2s ease'
        }
      }
    }
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" />
      <App />
    </MantineProvider>
  </StrictMode>,
)
