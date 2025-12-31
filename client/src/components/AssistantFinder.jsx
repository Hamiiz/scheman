import { useState } from 'react';
import { fetchAvailableAssistants } from '../lib/api';
import { PERIODS } from '../lib/periods';

export default function AssistantFinder() {
  const [date, setDate] = useState('2024-03-15');
  const [selectedPeriodId, setSelectedPeriodId] = useState(PERIODS[6].id); // Default to Period 6
  const [assistants, setAssistants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const period = PERIODS.find(p => p.id == selectedPeriodId);
    if (!period) return;

    try {
      const data = await fetchAvailableAssistants(date, period.start, period.end);
      setAssistants(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Find Lab Assistants</h2>
      <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
           <label className="block text-sm font-medium text-gray-700">Session Date</label>
           <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="p-2 border rounded w-full"
            required
          />
          <p className="text-xs text-gray-500 mt-1">Needed to check weekly capacity & conflicts.</p>
        </div>
        
        <div>
            <label className="block text-sm font-medium text-gray-700">Period</label>
            <select
                value={selectedPeriodId}
                onChange={(e) => setSelectedPeriodId(e.target.value)}
                className="p-2 border rounded w-full"
            >
                {PERIODS.filter(p => !p.isBreak).map(p => (
                    <option key={p.id} value={p.id}>
                        {p.label} ({p.display})
                    </option>
                ))}
            </select>
        </div>

        <div className="flex items-end">
            <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-blue-300 w-full"
            >
            {loading ? 'Searching...' : 'Search'}
            </button>
        </div>
      </form>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">First Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Name</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {assistants.length > 0 ? (
              assistants.map((student) => (
                <tr key={student.student_id}>
                  <td className="px-6 py-4 whitespace-nowrap">{student.student_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.first_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.last_name}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="px-6 py-4 text-center text-gray-500">No assistants found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
