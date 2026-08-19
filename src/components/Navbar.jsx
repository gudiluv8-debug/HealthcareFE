import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, LogOut, User, Calendar } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200/80 sticky top-0 z-50 back-drop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Branding Icon Anchor */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600 transition hover:opacity-90">
            <Activity className="h-6 w-6 text-blue-600 animate-pulse" />
            <span className="tracking-tight text-slate-900 font-extrabold">Health<span className="text-blue-600 font-medium">Care</span></span>
          </Link>

          {/* Dynamic Action Navigation Controls */}
          <div className="flex items-center gap-6">

            {user ? (
              <>
                {/* Patient Options Mapping */}
                {user.role === 'patient' && (
                  <>
                    <Link to="/patient/dashboard" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition flex items-center gap-1">
                      <User className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link to="/patient/book" className="bg-blue-50 text-blue-600 text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-100 transition flex items-center gap-1">
                      <Calendar className="h-4 w-4" /> Book Appointment
                    </Link>
                  </>
                )}

                {/* Doctor Options Mapping */}
                {user.role === 'doctor' && (
                  <>
                    <Link to="/doctor/dashboard" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition flex items-center gap-1">
                      Roster Logs
                    </Link>
                    <Link to="/doctor/planner" className="bg-emerald-50 text-emerald-600 text-sm font-bold px-4 py-2 rounded-lg hover:bg-emerald-100 transition">
                      Availability Planner
                    </Link>
                  </>
                )}

                {/* Secure Session Terminate Trigger */}
                <button 
                  onClick={handleLogoutClick}
                  className="text-sm font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-lg transition flex items-center gap-1.5 border border-transparent hover:border-rose-100"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              /* Public Access Trigger Link */
              <Link 
                to="/auth" 
                className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-700 shadow-sm shadow-blue-500/10 transition"
              >
                Access Portal
              </Link>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
