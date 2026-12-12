
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Sidebar from './components/Sidebar'

import Dashboard from './pages/Dashboard'
import Stock from './pages/Stock'
import Clients from './pages/Clients'
import Suppliers from './pages/Suppliers'
import Orders from './pages/Orders'
import Statistics from './pages/Statistics'
import Settings from './pages/Settings'

import './App.css'

function App() {
  return (
    <BrowserRouter>

      <div className="app">

        <Sidebar />

        <main className="main">

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/stock" element={<Stock />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>

        </main>

      </div>

    </BrowserRouter>
  )
}

export default App
