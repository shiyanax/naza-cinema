import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { client } from './appwrite.js'

// Verify Appwrite setup by pinging the backend server
client.ping().then(() => {
  console.log('✅ Appwrite connected successfully!')
}).catch((error) => {
  console.error('❌ Appwrite connection failed:', error)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
