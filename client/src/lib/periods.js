export const PERIODS = [
    { id: 1, label: 'Period 1', start: '08:30:00', end: '09:30:00', display: '08:30 AM - 09:30 AM' },
    { id: 2, label: 'Period 2', start: '09:30:00', end: '10:30:00', display: '09:30 AM - 10:30 AM' },
    { id: 3, label: 'Period 3', start: '10:30:00', end: '11:30:00', display: '10:30 AM - 11:30 AM' },
    { id: 4, label: 'Period 4', start: '11:30:00', end: '12:30:00', display: '11:30 AM - 12:30 PM' },
    { id: 'LUNCH', label: 'Lunch', start: '12:30:00', end: '13:30:00', isBreak: true, display: '12:30 PM - 01:30 PM' },
    { id: 5, label: 'Period 5', start: '13:30:00', end: '14:30:00', display: '01:30 PM - 02:30 PM' },
    { id: 6, label: 'Period 6', start: '14:30:00', end: '15:30:00', display: '02:30 PM - 03:30 PM' },
    { id: 7, label: 'Period 7', start: '15:30:00', end: '16:30:00', display: '03:30 PM - 04:30 PM' },
    { id: 8, label: 'Period 8', start: '16:30:00', end: '17:30:00', display: '04:30 PM - 05:30 PM' },
];

export const getPeriodLabel = (start, end) => {
    const p = PERIODS.find(p => p.start === start && p.end === end);
    return p ? p.display : `${start} - ${end}`; // Fallback
};
