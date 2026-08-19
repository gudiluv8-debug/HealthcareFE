import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, Clock, AlertCircle, PlusCircle, Activity, XCircle, RefreshCw } from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Reschedule state management tracks which appointment id is being edited
  const [editingId, setEditingId] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '' });

  const fetchAppointments = async () => {
    try {
      const response = await API.get('/appointments');
      if (response.data.status === 'success') {
        setAppointments(response.data.data.appointments);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve appointment files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you completely sure you want to cancel this healthcare reservation?')) return;
    try {
      const response = await API.patch(`/appointments/${id}/cancel`);
      // DIRECT FIX: Check the HTTP status code (200) instead of the data string
      if (response.status === 200) {
        fetchAppointments(); 
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to execute cancellation routing request.');
    }
  };
  
  // Action 2: Handle secure inline rescheduling commit 
  const handleRescheduleSubmit = async (e, id) => {
    e.preventDefault();
    try {
      await API.put(`/appointments/${id}`, rescheduleData);
      setEditingId(null);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Rescheduling block error. Chosen slot might be occupied.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Hello, {user?.name}</h1>
          <p className="text-sm font-semibold text-slate-500 flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-blue-500 animate-pulse" /> Patient Medical File Portal
          </p>
        </div>
        <Link to="/patient/book" className="bg-blue-600 text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-blue-700 shadow-md shadow-blue-500/10 transition flex items-center gap-2"><PlusCircle className="h-4 w-4" /> Book New Appointment</Link>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-700 text-sm font-medium">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Your Scheduled Appointments</h2>
        
        {appointments.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
            <Calendar className="h-12 w-12 text-slate-400 mx-auto" />
            <h4 className="text-md font-bold text-slate-800">No appointments scheduled</h4>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {appointments.map((appointment) => (
              <div key={appointment._id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Consultation File</span>
                    <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                      appointment.status === 'confirmed' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                      appointment.status === 'cancelled' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                      'bg-rose-50 border-rose-100 text-rose-700' // Captured rejected states cleanly
                    }`}>{appointment.status}</span>
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0"><User className="h-5 w-5" /></div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">Dr. {appointment.doctor?.user?.name || 'Medical Specialist'}</h4>
                      <p className="text-xs font-semibold text-blue-600 mt-0.5">{appointment.doctor?.specialty || 'General Practitioner'}</p>
                    </div>
                  </div>

                  {/* If doctor rejected appointment, clearly display the text payload explanation */}
                  {appointment.status === 'rejected' && appointment.rejectionReason && (
                    <div className="bg-rose-50 border border-rose-100/60 rounded-xl p-3 text-xs text-rose-700 font-semibold">
                      <span className="block font-bold text-rose-800">Reason for Rejection:</span>
                      "{appointment.rejectionReason}"
                    </div>
                  )}
                </div>

                {editingId === appointment._id ? (
                  /* INLINE RESCHEDULING PARAMETERS CONTROL MINI-FORM */
                  <form onSubmit={(e) => handleRescheduleSubmit(e, appointment._id)} className="space-y-2 pt-2 border-t border-slate-100">
                    <input 
                      type="date" 
                      min={new Date().toISOString().split('T')[0]}
                      required
                      onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                      className="w-full text-xs font-bold p-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-slate-50"
                    />
                    <input 
                      type="text" 
                      placeholder="e.g. 11:00" 
                      required
                      onChange={(e) => setRescheduleData({ ...rescheduleData, timeSlot: e.target.value })}
                      className="w-full text-xs font-bold p-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-slate-50"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="w-full bg-blue-600 text-white font-bold text-[11px] py-1.5 rounded-lg">Save</button>
                      <button type="button" onClick={() => setEditingId(null)} className="w-full bg-slate-100 text-slate-600 font-bold text-[11px] py-1.5 rounded-lg">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-slate-600 font-semibold text-xs">
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400" /> {appointment.date}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-slate-400" /> {appointment.timeSlot}</span>
                    </div>

                    {/* Show action controls only if appointment status isn't already processed as cancelled or rejected */}
                    {appointment.status === 'confirmed' && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setEditingId(appointment._id)}
                          className="border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1"
                        >
                          <RefreshCw className="h-3 w-3" /> Reschedule
                        </button>
                        <button
                          onClick={() => handleCancel(appointment._id)}
                          className="bg-rose-50 border border-rose-100/60 text-rose-600 hover:bg-rose-100 rounded-xl py-2 text-xs font-bold transition flex items-center justify-center gap-1"
                        >
                          <XCircle className="h-3 w-3" /> Cancel
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
