import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { User, Calendar, Clock, DollarSign, Stethoscope, AlertCircle, CheckCircle2 } from 'lucide-react';

const Booking = () => {
  const navigate = useNavigate();

  // --- CORE DATA SYSTEM STATES ---
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');

  // --- UI STATUS PROCESSING STATES ---
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ error: '', success: '' });

  // 1. Fetch available doctor profiles from database on mount
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await API.get('/doctors');
        if (response.data.status === 'success') {
          setDoctors(response.data.data.doctors);
        }
      } catch (err) {
        setMessage({ error: 'Failed to retrieve active doctor profiles from the server.', success: '', err });
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // 2. Calculate matching available slots when the date changes
  useEffect(() => {
    if (!selectedDoctor || !selectedDate) {
      setAvailableSlots([]);
      return;
    }

    const dateObj = new Date(selectedDate);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    const operationalDay = selectedDoctor.availability.find((item) => item.day === dayName);
    
    if (operationalDay) {
      setAvailableSlots(operationalDay.slots);
      setMessage({ error: '', success: '' });
    } else {
      setAvailableSlots([]);
      setMessage({ error: 'This practitioner does not operate on the selected weekday.', success: '' });
    }
    setSelectedSlot('');
  }, [selectedDate, selectedDoctor]);

  // 3. Central Submission Transaction Code Layer
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      setMessage({ error: 'Please select a practitioner, calendar date, and time slot.', success: '' });
      return;
    }

    setSubmitting(true);
    setMessage({ error: '', success: '' });

    try {
      const response = await API.post('/appointments', {
        doctorId: selectedDoctor._id,
        date: selectedDate,
        timeSlot: selectedSlot,
      });

      if (response.data.status === 'success') {
        setMessage({ error: '', success: 'Appointment booked successfully! Alert dispatched.' });
        setTimeout(() => navigate('/patient/dashboard'), 1500);
      }
    } catch (err) {
      setMessage({
        error: err.response?.data?.message || 'Transactional conflict error. Please select a different block.',
        success: '',
      });
    } finally {
      setSubmitting(false);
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
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Automated Scheduling Console</h1>
        <p className="text-slate-500 font-semibold text-sm mt-1">Select an active clinical expert to see their complete availability metrics instantly.</p>
      </div>

      {/* Global Status Response Feedback Banners */}
      {message.error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-700 text-sm font-medium">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{message.error}</span>
        </div>
      )}
      {message.success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-700 text-sm font-medium">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{message.success}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* PANEL LEFT: Doctor Profile Cards Selector Grid */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">1. Choose a Medical Specialist</h2>
          
          {doctors.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500 font-medium text-sm">
              No medical experts are currently registered on the platform network.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {doctors.map((doctor) => (
                <div
                  key={doctor._id}
                  onClick={() => {
                    setSelectedDoctor(doctor);
                    setSelectedDate('');
                    setAvailableSlots([]);
                    setSelectedSlot('');
                  }}
                  className={`bg-white border rounded-2xl p-5 cursor-pointer transition shadow-sm hover:shadow-md flex flex-col justify-between ${
                    selectedDoctor?._id === doctor._id
                      ? 'border-blue-500 ring-2 ring-blue-500/10'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                      <User className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-slate-900 text-sm">Dr. {doctor.user?.name}</h3>
                      <p className="text-xs font-bold text-blue-600 flex items-center gap-1">
                        <Stethoscope className="h-3.5 w-3.5" /> {doctor.specialty}
                      </p>
                      <p className="text-xs font-semibold text-slate-500 flex items-center gap-0.5 pt-1">
                        <DollarSign className="h-3.5 w-3.5 text-slate-400" /> ${doctor.consultationFee} Consultation
                      </p>
                    </div>
                  </div>

                  {/* PROACTIVE UX LOGIC: Exposes the internal timetable options row directly */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Weekly Schedule & Ranges</p>
                    <div className="space-y-1">
                      {doctor.availability.map((sched) => (
                        <div key={sched.day} className="flex items-center gap-2 text-xs font-medium text-slate-600">
                          <span className="w-16 text-[11px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-center">
                            {sched.day.substring(0, 3)}
                          </span>
                          <span className="text-[11px] text-slate-500 font-semibold truncate">
                            {sched.slots.join(' | ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
                {/* PANEL RIGHT: Unified Parameters Configuration Box Widget */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6 h-fit">
          <div className="space-y-1">
            <h2 className="text-md font-bold text-slate-900 tracking-tight">2. Appointment Allocation Settings</h2>
            {selectedDoctor ? (
              <p className="text-xs font-semibold text-slate-500">
                Active Selection: <span className="font-bold text-blue-600">Dr. {selectedDoctor.user?.name}</span>
              </p>
            ) : (
              <p className="text-xs font-bold text-rose-500 bg-rose-50 px-2 py-1 rounded border border-rose-100/60 w-fit">
                Please pick a practitioner first
              </p>
            )}
          </div>
          
          {/* Calendar Input field Layout Element */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Choose Appointment Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="date"
                disabled={!selectedDoctor}
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]} // Block choice of past dates dynamically
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 disabled:opacity-50 transition font-medium text-slate-700"
              />
            </div>
          </div>

          {/* Real-time Dynamic Slots Time Picker Grid Frame */}
          {availableSlots.length > 0 ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Select Available Time Block</label>
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2.5 px-1 text-xs font-bold border rounded-xl transition text-center flex items-center justify-center gap-1 ${
                      selectedSlot === slot
                        ? 'border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-500/10'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/60'
                    }`}
                  >
                    <Clock className="h-3 w-3 shrink-0 opacity-70" /> {slot}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            selectedDate && selectedDoctor && (
              <div className="text-xs font-semibold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-100 text-center">
                Practitioner does not operate on this particular day. Refer to their weekly timeline panel.
              </div>
            )
          )}

          {/* Central Workflow Secure Action Submit Button Trigger */}
          <button
            onClick={handleConfirmBooking}
            disabled={submitting || !selectedSlot}
            className="w-full bg-blue-600 text-white text-sm font-bold py-3.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 shadow-md shadow-blue-500/10 transition mt-4"
          >
            {submitting ? 'Acquiring Concurrency Lock...' : 'Finalize Healthcare Reservation'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Booking;