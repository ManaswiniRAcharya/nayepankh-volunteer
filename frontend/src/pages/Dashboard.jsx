import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  Pending:  'bg-yellow-100 text-yellow-700',
  Approved: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

export default function Dashboard() {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
      return;
    }
    
    axios.get('http://localhost:5000/api/admin/volunteers', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      setVolunteers(res.data);
      setLoading(false);
    })
    .catch(() => {
      localStorage.removeItem('token');
      navigate('/admin/login');
    });
  }, [token, navigate]);

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/admin/volunteers/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVolunteers(vs => vs.map(v => v._id === id ? { ...v, status } : v));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const exportCSV = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/admin/export', {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      // Create blob URL and trigger download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'volunteers.csv';
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
      alert('Export failed. Please try again.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login');
  };

  const counts = {
    total: volunteers.length,
    approved: volunteers.filter(v => v.status === 'Approved').length,
    pending: volunteers.filter(v => v.status === 'Pending').length,
    rejected: volunteers.filter(v => v.status === 'Rejected').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Volunteer Dashboard</h1>
          <div className="flex gap-3">
            <button onClick={exportCSV}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium">
              Export CSV
            </button>
            <button onClick={logout}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition text-sm font-medium">
              Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[['Total', counts.total, 'bg-blue-50 text-blue-700'],
            ['Approved', counts.approved, 'bg-green-50 text-green-700'],
            ['Pending', counts.pending, 'bg-yellow-50 text-yellow-700'],
            ['Rejected', counts.rejected, 'bg-red-50 text-red-700']].map(([label, val, cls]) => (
            <div key={label} className={`${cls} rounded-xl p-4`}>
              <p className="text-sm font-medium opacity-80">{label}</p>
              <p className="text-3xl font-bold">{val}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Name','Email','Phone','Location','Availability','Skills','Status','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-gray-600 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {volunteers.map(v => (
                  <tr key={v._id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-medium">{v.name}</td>
                    <td className="px-4 py-3 text-gray-600">{v.email}</td>
                    <td className="px-4 py-3">{v.phone}</td>
                    <td className="px-4 py-3">{v.location}</td>
                    <td className="px-4 py-3">{v.availability}</td>
                    <td className="px-4 py-3">{v.skills.join(', ')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[v.status]}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select 
                        value={v.status} 
                        onChange={e => updateStatus(v._id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-green-400"
                      >
                        <option>Pending</option>
                        <option>Approved</option>
                        <option>Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {volunteers.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-gray-400">
                      No volunteers yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}