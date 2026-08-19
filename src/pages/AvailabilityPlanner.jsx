import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Calendar, Clock, DollarSign, Stethoscope, AlertCircle, CheckCircle2, Save, Trash2, Plus } from 'lucide-react';

const AvailabilityPlanner = () => {
  const navigate = useNavigate();

  // --- CORE DATA CONFIGURATION STATE ---
  const [specialty, setSpecialty] = useState('');
  const [consultationFee, setConsultationFee] = useState('');
  const [availability, setAvailability] = useState([
    { day: 'Monday', slots: ['09:00', '10:00', '11:00'] } // Baseline development preset array map
  ]);

  // --- INTERFACE FEEDBACK STATES ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ error: '', success: '' });

  // 1. Fetch current profile layout states on component mount to initialize existing details
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await API.get('/doctors');
        if (response.data.status === 'success' && response.data.results > 0) {
          // Look for the specific database profile matching the logged-in doctor user id instance
          const activeUser = JSON.parse(localStorage.getItem('hc_user'));
          const currentDoctor = response.data.data.doctors.find(doc => doc.user?._id === activeUser?._id);
          
          if (currentDoctor) {
            setSpecialty(currentDoctor.specialty || '');
            setConsultationFee(currentDoctor.consultationFee || '');
            setAvailability(currentDoctor.availability || []);
          }
        }
      } catch (err) {
        setMessage({ error: 'Failed to synchronize existing calendar profiles.', success: '', err });
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, []);

  // 2. Automated API Upsert Submission Transaction Routing Execution Layer
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!specialty || !consultationFee || availability.length === 0) {
      setMessage({ error: 'Please specify your specialty, fee scale, and at least one schedule block.', success: '' });
      return;
    }

    setSaving(true);
    setMessage({ error: '', success: '' });

    try {
      const response = await API.post('/doctors/profile', {
        specialty,
        consultationFee: Number(consultationFee),
        availability
      });

      if (response.data.status === 'success') {
        setMessage({ error: '', success: 'Roster profile synchronized successfully!' });
        setTimeout(() => navigate('/doctor/dashboard'), 1500);
      }
    } catch (err) {
      setMessage({
        error: err.response?.data?.message || 'Failed to update administrative clinical data records.',
        success: ''
      });
    } finally {
      setSaving(false);
    }
  };

  // --- INNER STATE ARRAY MUTATION UTILITIES ---
  const handleAddDayRow = () => {
    const defaultDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    // Find the next available unconfigured weekday frame options to optimize selection flows
    const usedDays = availability.map(item => item.day);
    const nextFreeDay = defaultDays.find(d => !usedDays.includes(d)) || 'Monday';

    setAvailability([...availability, { day: nextFreeDay, slots: ['09:00'] }]);
  };

  const handleRemoveDayRow = (index) => {
    const updated = availability.filter((_, i) => i !== index);
    setAvailability(updated);
  };

  const handleDayChange = (index, value) => {
    const updated = [...availability];
    updated[index].day = value;
    setAvailability(updated);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Availability & Profile Planner</h1>
        <p className="text-slate-500 font-semibold text-sm mt-1">Configure your clinical consultation pricing matrix and weekly hours allocation.</p>
      </div>

      {/* Global Status Feedback Message Panels */}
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

      <form onSubmit={handleSaveProfile} className="space-y-8">
        
        {/* SECTION 1: CORE BIOGRAPHICAL ATTRIBUTES CARD */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Medical Specialty</label>
            <div className="relative">
              <Stethoscope className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Cardiology, Pediatrics, etc."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 font-semibold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Consultation Session Fee ($)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="number"
                value={consultationFee}
                onChange={(e) => setConsultationFee(e.target.value)}
                placeholder="150"
                min="0"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm bg-slate-50/50 font-semibold"
              />
            </div>
          </div>
        </div>
                {/* SECTION 2: DYNAMIC ROSTER EXPANSION INTERFACE GRID */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div className="space-y-0.5">
              <h3 className="text-md font-bold text-slate-900 tracking-tight">2. Manage Weekly Operations</h3>
              <p className="text-xs text-slate-500 font-medium">Add structured active days and configure individual hourly targets.</p>
            </div>
            <button
              type="button"
              onClick={handleAddDayRow}
              className="bg-blue-50 text-blue-600 border border-blue-100 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-blue-100 transition flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> Add Working Day
            </button>
          </div>

          <div className="space-y-4">
            {availability.map((item, index) => (
              <div 
                key={index} 
                className="p-4 bg-slate-50/50 border border-slate-200/60 rounded-xl space-y-4 shadow-inner"
              >
                <div className="flex justify-between items-center gap-4">
                  
                  {/* Weekday Selection Dropdown Component */}
                  <div className="flex items-center gap-2 max-w-xs w-full">
                    <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                    <select
                      value={item.day}
                      onChange={(e) => handleDayChange(index, e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-blue-500 bg-white"
                    >
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* Remove Whole Weekday Block Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveDayRow(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition"
                    title="Remove Day Block"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                </div>

                {/* Sub-Grid Block: Individual Time Slots Mapping Interface */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Configure Allocated Time Slots</label>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center">
                    {item.slots.map((slot, sIdx) => (
                      <div key={sIdx} className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-1 text-xs gap-1">
                        <input
                          type="text"
                          value={slot}
                          placeholder="09:00"
                          maxLength="5"
                          onChange={(e) => {
                            const updated = [...availability];
                            updated[index].slots[sIdx] = e.target.value;
                            setAvailability(updated);
                          }}
                          className="w-14 text-center p-0.5 focus:outline-none font-bold text-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...availability];
                            updated[index].slots = updated[index].slots.filter((_, i) => i !== sIdx);
                            setAvailability(updated);
                          }}
                          className="text-slate-300 hover:text-rose-500 text-[10px] font-bold px-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    
                    {/* Add Individual Hour Unit Trigger Button */}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...availability];
                        // Proactively guess standard 1-hour intervals for faster creation flows
                        const lastSlot = updated[index].slots[updated[index].slots.length - 1] || "08:00";
                        const [hours, minutes] = lastSlot.split(':').map(Number);
                        const nextHourStr = `${String((hours + 1) % 24).padStart(2, '0')}:${String(minutes || 0).padStart(2, '0')}`;
                        
                        updated[index].slots.push(nextHourStr);
                        setAvailability(updated);
                      }}
                      className="px-2 py-1 bg-white border border-dashed border-slate-300 hover:border-blue-400 text-slate-500 hover:text-blue-600 rounded-lg text-[11px] font-bold transition"
                    >
                      + Slot
                    </button>
                  </div>

                </div>

              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM ACTION BAR: Submit Central Form Config Block */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold px-6 py-3.5 rounded-xl shadow-md shadow-emerald-500/10 transition flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Syncing Profiles...' : 'Commit Matrix & Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AvailabilityPlanner;
