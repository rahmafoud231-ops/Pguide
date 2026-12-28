import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/layout/SiteLayout'
import Discover from './pages/Discover'
import PlantDetails from './pages/PlantDetails'
import Assessment from './pages/Assessment'
import Results from './pages/Results'
import Garden from './pages/Garden'
import GardenPlant from './pages/GardenPlant'
import Care from './pages/Care'
import CareProvider from './context/CareProvider'
import Home from './pages/Home'

export default function App() {
  return (
    <BrowserRouter>
      <CareProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/plants/:slug" element={<PlantDetails />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/results" element={<Results />} />
            <Route path="/garden" element={<Garden />} />
            <Route path="/garden/:id" element={<GardenPlant />} />
            <Route path="/care" element={<Care />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </CareProvider>
    </BrowserRouter>
  )
}
