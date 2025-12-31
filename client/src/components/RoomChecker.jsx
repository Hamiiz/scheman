import { useState } from 'react';
import { fetchAvailableRooms } from '../lib/api';
import { PERIODS } from '../lib/periods';

export default function RoomChecker() {
  const [date, setDate] = useState('2024-06-10');
  const [selectedPeriodId, setSelectedPeriodId] = useState(PERIODS[0].id);
  const [minCapacity, setMinCapacity] = useState(30);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const period = PERIODS.find(p => p.id == selectedPeriodId);
    if (!period) return;

    try {
      const data = await fetchAvailableRooms(date, period.start, period.end, minCapacity);
      setRooms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-8">
      <h2 className="text-xl font-bold mb-4">Check Exam Room Availability</h2>
      <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div>
            <label className="block text-sm font-medium text-gray-700">Exam Date</label>
            <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="p-2 border rounded w-full"
            required
            />
            <p className="text-xs text-gray-500 mt-1">Checks for specific exam clashes.</p>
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

        <div>
            <label className="block text-sm font-medium text-gray-700">Min Capacity</label>
            <input
            type="number"
            placeholder="Min Capacity"
            value={minCapacity}
            onChange={(e) => setMinCapacity(e.target.value)}
            className="p-2 border rounded w-full"
            min="1"
            />
        </div>

        <div className="flex items-end">
             <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:bg-green-300 w-full"
            >
            {loading ? 'Checking...' : 'Check'}
            </button>
        </div>
      </form>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Capacity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <tr key={room.room_id}>
                  <td className="px-6 py-4 whitespace-nowrap font-bold">{room.room_number}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{room.capacity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-400">{room.room_id}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="px-6 py-4 text-center text-gray-500">No rooms available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
