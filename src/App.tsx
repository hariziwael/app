import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import CreateRoom from './pages/CreateRoom'
import JoinRoom from './pages/JoinRoom'
import WaitingRoom from './pages/WaitingRoom'
import PhotoboothCamera from './pages/PhotoboothCamera'
import PhotoboothCameraDesktop from './pages/PhotoboothCameraDesktop'
import FilterSelection from './pages/FilterSelection'
import PhotoReview from './pages/PhotoReview'
import FinalPhotoStrip from './pages/FinalPhotoStrip'
import PrintPage from './pages/PrintPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/create" element={<CreateRoom />} />
      <Route path="/join" element={<JoinRoom />} />
      <Route path="/room/:code/waiting" element={<WaitingRoom />} />
      <Route path="/room/:code/booth" element={<PhotoboothCamera />} />
      <Route path="/room/:code/booth-desktop" element={<PhotoboothCameraDesktop />} />
      <Route path="/room/:code/filters" element={<FilterSelection />} />
      <Route path="/room/:code/review" element={<PhotoReview />} />
      <Route path="/room/:code/strip" element={<FinalPhotoStrip />} />
      <Route path="/room/:code/print" element={<PrintPage />} />
    </Routes>
  )
}

export default App