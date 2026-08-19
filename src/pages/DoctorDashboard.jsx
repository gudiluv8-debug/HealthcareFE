import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, Clock, AlertCircle, CalendarRange, ClipboardList, Ban } from 'lucide-react';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State management to track which appointment ID is targeted for a reason injection
  const [rejectingId, setRejectingId] = useState(null);
  const [reasonText, setReasonText] = useState('');

  const fetchDoctorRoster = async () => {
    try {
      const response = await API.get('/appointments');
      if (response.data.status === 'success') {
        setAppointments(response.data.data.appointments);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sync clinical schedule records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorRoster();
  }, []);

  const handleRejectSubmit = async (e, id) => {
    e.preventDefault();
    if (!reasonText) return alert('Please enter a clear explanation reason for the patient.');
    
    try {
      const response = await API.patch(`/appointments/${id}/reject`, { reason: reasonText });
      // DIRECT FIX: Check the HTTP status code (200) instead of the data string
      if (response.status === 200) {
        setRejectingId(null);
        setReasonText('');
        fetchDoctorRoster(); 
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rejection action payload.');
      console.log(err.response?.data?.message)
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Welcome, Dr. {user?.name}</h1>
          <p className="text-sm font-semibold text-slate-500 flex items-center gap-1.5"><ClipboardList className="h-4 w-4 text-emerald-500" /> Active Practitioner Roster Matrix</p>
        </div>
        <Link to="/doctor/planner" className="bg-emerald-600 text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-emerald-700 shadow-md shadow-emerald-500/10 transition flex items-center gap-2"><CalendarRange className="h-4 w-4" /> Configure Availability Planner</Link>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-700 text-sm font-medium">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Upcoming Clinical Consultations</h2>
        
        {appointments.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
            <User className="h-6 w-6 text-slate-400 mx-auto" />
            <h4 className="text-md font-bold text-slate-800">Your schedule is empty</h4>
          </div>
        ) : (
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-4 px-6">Patient Name</th>
                    <th className="py-4 px-6">Email Address</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Time Block</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm font-semibold text-slate-700">
                  {appointments.map((appointment) => (
                    <tr key={appointment._id} className="hover:bg-slate-50/60 transition">
                      <td className="py-4 px-6 font-bold text-slate-900 flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center font-normal text-xs uppercase">
                          {appointment.patient?.name ? appointment.patient.name.charAt(0) : 'P'}
                        </div>
                        {appointment.patient?.name || 'Anonymous Patient'}
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-medium">{appointment.patient?.email || 'N/A'}</td>
                      <td className="py-4 px-6 text-slate-600"><span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-slate-400" /> {appointment.date}</span></td>
                      <td className="py-4 px-6 text-slate-600"><span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> {appointment.timeSlot}</span></td>
                      <td className="py-4 px-6">
                        <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                          appointment.status === 'confirmed' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                          appointment.status === 'cancelled' ? 'bg-amber-50 border-amber-100 text-amber-700' :
                          'bg-rose-50 border-rose-100 text-rose-700'
                        }`}>{appointment.status}</span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {rejectingId === appointment._id ? (
                          /* INLINE REJECTION INPUT FIELD FORM */
                          <form onSubmit={(e) => handleRejectSubmit(e, appointment._id)} className="flex items-center gap-2 justify-end">
                            <input 
                              type="text" 
                              required
                              placeholder="Reason for rejection..." 
                              value={reasonText}
                              onChange={(e) => setReasonText(e.target.value)}
                              className="text-xs font-bold p-2 border border-slate-200 rounded-lg focus:outline-none focus:border-rose-500 bg-white"
                            />
                            <button type="submit" className="bg-rose-600 text-white font-bold text-xs px-3 py-2 rounded-lg">Confirm</button>
                            <button type="button" onClick={() => setRejectingId(null)} className="text-slate-400 text-xs font-bold hover:text-slate-600 px-1">Cancel</button>
                          </form>
                        ) : (
                          appointment.status === 'confirmed' && (
                            <button
                              onClick={() => setRejectingId(appointment._id)}
                              className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100/60 hover:bg-rose-100 transition px-3 py-1.5 rounded-xl inline-flex items-center gap-1"
                            >
                              <Ban className="h-3.5 w-3.5" /> Reject
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;
