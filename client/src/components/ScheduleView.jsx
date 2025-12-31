import { useState, useEffect } from 'react';
import { fetchSchedules } from '../lib/api';
import { PERIODS } from '../lib/periods';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function ScheduleView() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSection, setSelectedSection] = useState('All');

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const data = await fetchSchedules();
      setSchedules(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedules();
  }, []);

  const handleExport = () => {
    if (schedules.length === 0) return;

    const headers = ['Section', 'Course', 'Teacher', 'Day', 'Start Time', 'End Time', 'Room'];
    const csvContent = [
      headers.join(','),
      ...schedules.map(row => 
        [row.section_name, row.course_code, `${row.teacher_first} ${row.teacher_last}`, row.day_of_week, row.start_time, row.end_time, row.room_number].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'schedule_export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Extract unique sections
  const sections = ['All', ...new Set(schedules.map(s => s.section_name))];

  // Filter schedules based on selection
  const filteredSchedules = selectedSection === 'All' 
    ? schedules 
    : schedules.filter(s => s.section_name === selectedSection);

  // Helper to find schedule item for a specific day and period
  const getScheduleItem = (day, period) => {
    return filteredSchedules.find(s => 
      s.day_of_week === day && 
      s.start_time === period.start
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mt-4">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-bold">Weekly Timetable</h2>
        
        <div className="flex gap-4 items-center w-full md:w-auto">
            <select 
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="p-2 border rounded"
            >
                {sections.map(sec => <option key={sec} value={sec}>{sec}</option>)}
            </select>
            <button
            onClick={handleExport}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:opacity-50 whitespace-nowrap"
            disabled={schedules.length === 0}
            >
            Export CSV
            </button>
        </div>
      </div>

      {loading && <div className="text-gray-500">Loading schedules...</div>}
      {error && <div className="text-red-500">{error}</div>}

      {!loading && !error && (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 w-20">Period</th>
                <th className="border p-2 w-28">Time</th>
                {DAYS.map(day => (
                    <th key={day} className="border p-2">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
                {PERIODS.map(period => (
                    <tr key={period.id} className={period.isBreak ? "bg-gray-50" : "bg-white"}>
                        <td className="border p-2 font-medium text-center">{period.label}</td>
                        <td className="border p-2 text-xs text-gray-500 text-center">
                            {period.display}
                        </td>
                        
                        {period.isBreak ? (
                            <td colSpan={5} className="border p-2 text-center text-gray-400 italic">
                                Break
                            </td>
                        ) : (
                            DAYS.map(day => {
                                const item = getScheduleItem(day, period);
                                return (
                                    <td key={day} className="border p-2 text-center h-20 align-middle relative group">
                                         {item ? (
                                             <div className="bg-blue-50 text-blue-900 p-1 rounded text-sm h-full flex flex-col justify-between">
                                                 <div className="font-bold">{item.course_code}</div>
                                                 <div className="text-xs font-semibold">{item.teacher_last}</div>
                                                 <div className="text-xs text-gray-500 flex justify-between px-1">
                                                     <span>{item.section_name}</span>
                                                     <span>Rm {item.room_number}</span>
                                                 </div>
                                             </div>
                                         ) : (
                                             <span className="text-gray-200">-</span>
                                         )}
                                    </td>
                                );
                            })
                        )}
                    </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
