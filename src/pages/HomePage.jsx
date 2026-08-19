import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, ShieldCheck, Zap, ArrowRight, CheckCircle, Users } from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-20 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="text-center max-w-4xl mx-auto pt-8 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <Zap className="h-3.5 w-3.5 fill-blue-600" /> Automated Healthcare Grid
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-none">
          Skip the Waiting Room. <br />
          <span className="text-blue-600">Book Instantly.</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
          A secure, automated scheduling matrix connecting patients with specialized medical practitioners. Zero double-bookings. Instant email alerts.
        </p>
        
        {/* Dynamic Context Buttons based on user login state */}
        <div className="pt-4 flex justify-center gap-4">
          {user ? (
            <Link
              to={user.role === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard'}
              className="bg-slate-900 text-white text-sm font-bold px-6 py-3.5 rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-900/10 flex items-center gap-2"
            >
              Go to Workspace Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="bg-blue-600 text-white text-sm font-bold px-6 py-3.5 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/10 flex items-center gap-2"
              >
                Book An Appointment <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                className="bg-white border border-slate-200 text-slate-700 text-sm font-bold px-6 py-3.5 rounded-xl hover:bg-slate-50 transition"
              >
                Join as a Doctor
              </Link>
            </>
          )}
        </div>
      </section>

      {/* 2. CORE VALUE METRICS / FEATURES */}
      <section className="grid sm:grid-cols-3 gap-8 max-w-6xl mx-auto">
        
        {/* Card 1: Race-Condition Blockers */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-5">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Concurrency Protection</h3>
          <p className="text-sm font-medium text-slate-500 leading-relaxed">
            Powered by atomic database compound indices to guarantee a time slot can never be overlappingly reserved by separate user threads.
          </p>
        </div>

        {/* Card 2: Instant Background Alerts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-5">
            <Calendar className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Automated Confirmations</h3>
          <p className="text-sm font-medium text-slate-500 leading-relaxed">
            Asynchronous notification workers automatically send stylized HTML confirmations to your inbox immediately after database commits.
          </p>
        </div>

        {/* Card 3: Dynamic Dashboards */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="h-12 w-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-5">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">Role-Based Ecosystems</h3>
          <p className="text-sm font-medium text-slate-500 leading-relaxed">
            Strict structural separation between individual Patient booking portals and Doctor timeline administrative work rosters.
          </p>
        </div>

      </section>

      {/* 3. WORKFLOW METRICS */}
      <section className="bg-slate-900 rounded-3xl text-white p-8 sm:p-12 max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Engineered for Modern Clinical Workflows.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base font-medium leading-relaxed">
            Our backend architecture works seamlessly alongside the client application interface layer to ensure zero delays during high-volume server traffic events.
          </p>
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <CheckCircle className="h-4 w-4 text-emerald-400" /> Secure JSON Web Token auth state tracking
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <CheckCircle className="h-4 w-4 text-emerald-400" /> Integrated client-side Axios endpoint proxies
            </div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
              <CheckCircle className="h-4 w-4 text-emerald-400" /> Robust layout grids engineered via Tailwind utilities
            </div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/60 space-y-4 shadow-xl">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-400">System Activity Logs</h4>
          <div className="font-mono text-xs text-slate-300 space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto">
            <p className="text-slate-500">[2026-07-06 15:19:02] API Request: POST /api/appointments</p>
            <p className="text-emerald-400">[2026-07-06 15:19:02] SUCCESS: Atomic lock acquired on cluster shard-0</p>
            <p className="text-blue-400">[2026-07-06 15:19:03] ASYNC: Nodemailer triggered message dispatch pipeline</p>
            <p className="text-slate-500">[2026-07-06 15:19:03] Response: 201 Created</p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default HomePage;