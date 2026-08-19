import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, ShieldAlert, CheckCircle2 } from 'lucide-react';

const AuthPage = () => {
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  // Component States
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('patient'); // Default fallback role selection
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [uiFeedback, setUiFeedback] = useState({ error: '', success: '', submitting: false });

  // Input Change Interceptor
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (uiFeedback.error) setUiFeedback({ ...uiFeedback, error: '' }); // Clear errors while typing
  };

  // Central Form Submission Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUiFeedback({ error: '', success: '', submitting: true });

    // Client-side payload structural validation check
    if (!formData.email || !formData.password || (!isLogin && !formData.name)) {
      setUiFeedback({ error: 'Please populate all mandatory data fields.', success: '', submitting: false });
      return;
    }

    let results;
    if (isLogin) {
      // Trigger context execution login routine
      results = await login(formData.email, formData.password);
    } else {
      // Trigger context execution signup routine
      results = await signup(formData.name, formData.email, formData.password, role);
    }

    if (results.success) {
      setUiFeedback({ error: '', success: 'Authenticating...', submitting: false });
      
      // Delay navigation slightly to let state transitions commit to memory smoothly
      setTimeout(() => {
        // Read current role context safely to route to the correct portal landing track
        const targets = localStorage.getItem('hc_user_role');
        if (targets === 'doctor') {
          navigate('/doctor/dashboard');
        } else {
          navigate('/patient/dashboard');
        }
      }, 800);
    } else {
      setUiFeedback({ error: results.message, success: '', submitting: false });
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xl shadow-slate-100/50">
      
      {/* 1. Header Typography Navigation Switchers */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-sm font-semibold text-slate-500 mt-2">
          {isLogin ? "Access your unified medical workspace" : "Join the automated healthcare grid"}
        </p>
      </div>

      {/* 2. Visual Alert Status Bars */}
      {uiFeedback.error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3 text-rose-700 text-sm font-medium">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{uiFeedback.error}</span>
        </div>
      )}
      {uiFeedback.success && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3 text-emerald-700 text-sm font-medium">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{uiFeedback.success}</span>
        </div>
      )}

      {/* 3. Core Action Interactive Form Element */}
      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Sign up Exclusive Name Tracker block */}
        {!isLogin && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 transition"
              />
            </div>
          </div>
        )}

        {/* Global Email Form Group */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 transition"
            />
          </div>
        </div>

        {/* Global Password Form Group */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 transition"
            />
          </div>
        </div>

        {/* Sign up Exclusive Role Multi-Checkbox Block Selector */}
        {!isLogin && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Account Workspace Role</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('patient')}
                className={`py-3 px-4 rounded-xl text-sm font-bold border transition text-center ${
                  role === 'patient'
                    ? 'border-blue-500 bg-blue-50/60 text-blue-600'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                I am a Patient
              </button>
              <button
                type="button"
                onClick={() => setRole('doctor')}
                className={`py-3 px-4 rounded-xl text-sm font-bold border transition text-center ${
                  role === 'doctor'
                    ? 'border-emerald-500 bg-emerald-50/60 text-emerald-600'
                    : 'border-slate-200 hover:border-slate-300 text-slate-600'
                }`}
              >
                I am a Doctor
              </button>
            </div>
          </div>
        )}

        {/* Form Action Submit Trigger Button Component */}
        <button
          type="submit"
          disabled={uiFeedback.submitting}
          className={`w-full text-sm font-bold py-3.5 rounded-xl transition text-white shadow-md ${
            isLogin 
              ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/10' 
              : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10'
          } disabled:opacity-50`}
        >
          {uiFeedback.submitting ? 'Verifying...' : isLogin ? 'Sign In To Account' : 'Register Secure Account'}
        </button>
      </form>

      {/* 4. Interface State Toggle Buttons */}
      <div className="mt-8 pt-6 border-t border-slate-100 text-center">
        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setUiFeedback({ error: '', success: '', submitting: false });
          }}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
        >
          {isLogin ? "New to the platform? Create an account" : "Already registered? Access portal login"}
        </button>
      </div>

    </div>
  );
};

export default AuthPage;
