import { useState, useEffect } from 'react';
import { fetchSections, fetchRooms, fetchCourses, fetchTeachers, addSchedule } from '../lib/api';
import { PERIODS } from '../lib/periods';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function ClassScheduler({ onScheduleAdded }) {
    const [sections, setSections] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [courses, setCourses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    
    const [selectedSection, setSelectedSection] = useState('');
    const [selectedRoom, setSelectedRoom] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedTeacher, setSelectedTeacher] = useState('');
    const [selectedDay, setSelectedDay] = useState(DAYS[0]);
    const [selectedPeriodId, setSelectedPeriodId] = useState(PERIODS[0].id);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        Promise.all([fetchSections(), fetchRooms(), fetchCourses(), fetchTeachers()])
            .then(([sectionsData, roomsData, coursesData, teachersData]) => {
                setSections(sectionsData);
                setRooms(roomsData);
                setCourses(coursesData);
                setTeachers(teachersData);
                
                if (sectionsData.length > 0) setSelectedSection(sectionsData[0].section_id);
                if (roomsData.length > 0) setSelectedRoom(roomsData[0].room_id);
                if (coursesData.length > 0) setSelectedCourse(coursesData[0].course_id);
                if (teachersData.length > 0) setSelectedTeacher(teachersData[0].teacher_id);
            })
            .catch(err => setError('Failed to load form data'));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        const period = PERIODS.find(p => p.id == selectedPeriodId);
        if (!period) return;

        try {
            await addSchedule({
                section_id: selectedSection,
                course_id: selectedCourse,
                teacher_id: selectedTeacher,
                room_id: selectedRoom,
                day_of_week: selectedDay,
                start_time: period.start,
                end_time: period.end
            });
            setSuccess('Class scheduled successfully!');
            if (onScheduleAdded) onScheduleAdded(); 
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border-l-4 border-yellow-500">
            <h2 className="text-xl font-bold mb-4">Class Scheduler</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Section */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Section</label>
                    <select
                        value={selectedSection}
                        onChange={(e) => setSelectedSection(e.target.value)}
                        className="p-2 border rounded w-full"
                        required
                    >
                        {sections.map(s => (
                            <option key={s.section_id} value={s.section_id}>{s.name} (Y{s.year_level})</option>
                        ))}
                    </select>
                </div>

                {/* Course */}
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Course</label>
                    <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="p-2 border rounded w-full"
                        required
                    >
                        {courses.map(c => (
                            <option key={c.course_id} value={c.course_id}>{c.code}</option>
                        ))}
                    </select>
                </div>

                {/* Teacher */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Teacher</label>
                    <select
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                        className="p-2 border rounded w-full"
                        required
                    >
                        {teachers.map(t => (
                            <option key={t.teacher_id} value={t.teacher_id}>{t.first_name} {t.last_name}</option>
                        ))}
                    </select>
                </div>

                {/* Room */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Room</label>
                    <select
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom(e.target.value)}
                        className="p-2 border rounded w-full"
                        required
                    >
                        {rooms.map(r => (
                            <option key={r.room_id} value={r.room_id}>
                                {r.room_number} (Cap: {r.capacity})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Day */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Day</label>
                    <select
                        value={selectedDay}
                        onChange={(e) => setSelectedDay(e.target.value)}
                        className="p-2 border rounded w-full"
                    >
                        {DAYS.map(day => <option key={day} value={day}>{day}</option>)}
                    </select>
                </div>

                {/* Period */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Period</label>
                    <select
                        value={selectedPeriodId}
                        onChange={(e) => setSelectedPeriodId(e.target.value)}
                        className="p-2 border rounded w-full"
                    >
                        {PERIODS.filter(p => !p.isBreak).map(p => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-end lg:col-span-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-yellow-600 text-white p-2 rounded hover:bg-yellow-700 disabled:bg-yellow-300 w-full"
                    >
                        {loading ? 'Saving...' : 'Add Class'}
                    </button>
                </div>
            </form>

            {error && <div className="text-red-500 mt-2 font-medium">{error}</div>}
            {success && <div className="text-green-600 mt-2 font-medium">{success}</div>}
        </div>
    );
}
