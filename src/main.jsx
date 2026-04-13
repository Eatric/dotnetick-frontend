import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Contexts from './contexts/Contexts.jsx'
import I18nProvider from './i18n/I18nProvider.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <I18nProvider>
      <Contexts>
        <App />
      </Contexts>
    </I18nProvider>
  </React.StrictMode>,
)
