import { useState } from 'react';
import axios from 'axios';

const SKILLS = ['Content Writing', 'Social Media', 'Graphic Design',
                 'Fieldwork', 'Teaching', 'Technical / IT', 'Fundraising'];

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', location: '', availability: '', skills: []
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleSkill = (skill) => {
    setForm(f => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter(s => s !== skill)
        : [...f.skills, skill]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      return setError('Please enter a valid email.');
    if (!/^\d{10}$/.test(form.phone))
      return setError('Phone must be 10 digits.');
    if (form.skills.length === 0)
      return setError('Please select at least one skill.');
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/volunteers/register', form);
      setMsg('🎉 Registration successful! We will be in touch soon.');
      setForm({ name: '', email: '', phone: '', location: '', availability: '', skills: [] });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-orange-600 mb-1">NayePankh Foundation</h1>
        <p className="text-gray-500 mb-6">Volunteer Registration</p>

        {msg && <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">{msg}</div>}
        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[['name','Full Name','text'],['email','Email Address','email'],
            ['phone','Phone Number','tel'],['location','City, State','text']].map(([field, label, type]) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input type={type} required value={form[field]}
                onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"/>
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
            <select required value={form.availability}
              onChange={e => setForm(f => ({ ...f, availability: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400">
              <option value="">Select availability</option>
              {['Weekends only','Weekdays only','Full-time','Part-time'].map(o => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Skills (select all that apply)</label>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(skill => (
                <button type="button" key={skill} onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1 rounded-full text-sm border transition ${
                    form.skills.includes(skill)
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                  }`}>{skill}</button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50">
            {loading ? 'Submitting...' : 'Register as Volunteer'}
          </button>
        </form>
      </div>
    </div>
  );
}