import { useState } from 'react';
import { addSection, addCourse, addTeacher } from '../lib/api';

export default function DataManagement() {
  const [sectionName, setSectionName] = useState('');
  const [yearLevel, setYearLevel] = useState(1);
  
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');

  const [teacherFirst, setTeacherFirst] = useState('');
  const [teacherLast, setTeacherLast] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');

  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAddSection = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await addSection({ name: sectionName, year_level: parseInt(yearLevel) });
      setMessage({ type: 'success', text: 'Section added successfully!' });
      setSectionName('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await addCourse({ name: courseName, code: courseCode });
      setMessage({ type: 'success', text: 'Course added successfully!' });
      setCourseName('');
      setCourseCode('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      await addTeacher({ first_name: teacherFirst, last_name: teacherLast, email: teacherEmail });
      setMessage({ type: 'success', text: 'Teacher added successfully!' });
      setTeacherFirst('');
      setTeacherLast('');
      setTeacherEmail('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {/* Add Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Add New Section</h2>
        <form onSubmit={handleAddSection} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Section Name</label>
            <input
              type="text"
              placeholder="e.g. Section D"
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Year Level</label>
            <input
              type="number"
              min="1"
              max="6"
              value={yearLevel}
              onChange={(e) => setYearLevel(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
          >
            Add Section
          </button>
        </form>
      </div>

      {/* Add Course */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Add New Course</h2>
        <form onSubmit={handleAddCourse} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Course Code</label>
            <input
              type="text"
              placeholder="e.g. CS101"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700">Course Name</label>
            <input
              type="text"
              placeholder="e.g. Intro to Programming"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:bg-green-300"
          >
            Add Course
          </button>
        </form>
      </div>

      {/* Add Teacher */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4">Add New Teacher</h2>
        <form onSubmit={handleAddTeacher} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">First Name</label>
            <input
              type="text"
              placeholder="e.g. Alan"
              value={teacherFirst}
              onChange={(e) => setTeacherFirst(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700">Last Name</label>
            <input
              type="text"
              placeholder="e.g. Turing"
              value={teacherLast}
              onChange={(e) => setTeacherLast(e.target.value)}
              className="p-2 border rounded w-full"
              required
            />
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              placeholder="e.g. alan@uni.edu"
              value={teacherEmail}
              onChange={(e) => setTeacherEmail(e.target.value)}
              className="p-2 border rounded w-full"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 text-white p-2 rounded hover:bg-teal-700 disabled:bg-teal-300"
          >
            Add Teacher
          </button>
        </form>
      </div>

      {message && (
        <div className={`md:col-span-3 p-3 rounded ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
