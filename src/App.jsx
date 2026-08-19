import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import Home from './pages/HomePage';
import Auth from './pages/AuthPage';
import PatientDashboard from './pages/PatientDashboard';
import Booking from './pages/Booking';
import DoctorDashboard from './pages/DoctorDashboard';
import AvailabilityPlanner from './pages/AvailabilityPlanner';

function App() {

  // const Navigate = useNavigate()

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Global Navigation Header Bar */}
        <Navbar />
        
        {/* Main View Port Frame Area */}
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            {/* PUBLIC ACCESS CHANNELS */}
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />

            {/* SECURE PATIENT EXCLUSIVE PORTALS */}
            <Route 
              path="/patient/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/patient/book" 
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <Booking />
                </ProtectedRoute>
              } 
            />

            {/* SECURE DOCTOR EXCLUSIVE PORTALS */}
            <Route 
              path="/doctor/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/doctor/planner" 
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <AvailabilityPlanner />
                </ProtectedRoute>
              } 
            />

            {/* FALLBACK CATCHALL CUL-DE-SAC */}
            {/* <Route path="*" element={<Navigate to="/" replace />} /> */}
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
