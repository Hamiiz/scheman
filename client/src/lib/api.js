const API_BASE_URL = 'http://localhost:3000/api';

export const fetchAvailableAssistants = async (date, startTime, endTime) => {
    const params = new URLSearchParams({ date, startTime, endTime });
    const response = await fetch(`${API_BASE_URL}/available-assistants?${params}`);
    if (!response.ok) throw new Error('Failed to fetch assistants');
    return response.json();
};

export const fetchAvailableRooms = async (date, startTime, endTime, minCapacity) => {
    const params = new URLSearchParams({ date, startTime, endTime, minCapacity });
    const response = await fetch(`${API_BASE_URL}/available-rooms?${params}`);
    if (!response.ok) throw new Error('Failed to fetch rooms');
    return response.json();
};

export const fetchSchedules = async () => {
    const response = await fetch(`${API_BASE_URL}/schedules`);
    if (!response.ok) throw new Error('Failed to fetch schedules');
    return response.json();
};

export const fetchSections = async () => {
    const response = await fetch(`${API_BASE_URL}/sections`);
    if (!response.ok) throw new Error('Failed to fetch sections');
    return response.json();
};

export const addSection = async (sectionData) => {
    const response = await fetch(`${API_BASE_URL}/sections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectionData),
    });
    if (!response.ok) throw new Error('Failed to add section');
    return response.json();
};

export const fetchCourses = async () => {
    const response = await fetch(`${API_BASE_URL}/courses`);
    if (!response.ok) throw new Error('Failed to fetch courses');
    return response.json();
};

export const addCourse = async (courseData) => {
    const response = await fetch(`${API_BASE_URL}/courses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
    });
    if (!response.ok) throw new Error('Failed to add course');
    return response.json();
};

export const fetchTeachers = async () => {
    const response = await fetch(`${API_BASE_URL}/teachers`);
    if (!response.ok) throw new Error('Failed to fetch teachers');
    return response.json();
};

export const addTeacher = async (teacherData) => {
    const response = await fetch(`${API_BASE_URL}/teachers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teacherData),
    });
    if (!response.ok) throw new Error('Failed to add teacher');
    return response.json();
};

export const fetchRooms = async () => {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    if (!response.ok) throw new Error('Failed to fetch rooms');
    return response.json();
};

export const addSchedule = async (scheduleData) => {
    const response = await fetch(`${API_BASE_URL}/schedule`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(scheduleData),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add schedule');
    }
    return response.json();
}
