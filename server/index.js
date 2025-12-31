const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// --- Assistants & Rooms APIs (Unchanged) ---

app.get('/api/available-assistants', async (req, res) => {
  const { date, startTime, endTime } = req.query;
  if (!date || !startTime || !endTime) {
    return res.status(400).json({ error: 'Missing parameters' });
  }
  try {
    const query = `
      SELECT s.student_id, s.first_name, s.last_name
      FROM Students s
      WHERE s.is_lab_assistant = TRUE
        AND s.lab_assistant_capacity > (
          SELECT COUNT(*) 
          FROM LabSessionAssignments lsa 
          WHERE lsa.assistant_student_id = s.student_id
            AND EXTRACT(WEEK FROM lsa.session_date) = EXTRACT(WEEK FROM $1::DATE)
        )
        AND NOT EXISTS (
          SELECT 1 FROM Schedule sc
          JOIN Sections sec ON sc.section_id = sec.section_id
          WHERE sec.section_id = s.section_id
            AND sc.day_of_week = TRIM(TO_CHAR($1::DATE, 'Day'))
            AND sc.start_time < $3
            AND sc.end_time > $2
        );
    `;
    const { rows } = await db.query(query, [date, startTime, endTime]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/available-rooms', async (req, res) => {
  const { date, startTime, endTime, minCapacity } = req.query;
  try {
    const query = `
      SELECT r.room_id, r.room_number, r.capacity
      FROM Classrooms r
      WHERE r.is_exam_venue = TRUE
        AND r.capacity >= $4
        AND NOT EXISTS (
          SELECT 1 FROM ExamSchedules es
          WHERE es.room_id = r.room_id
            AND es.exam_date = $1
            AND es.start_time < $3
            AND es.end_time > $2
        )
        AND NOT EXISTS (
          SELECT 1 FROM Schedule sc
          WHERE sc.room_id = r.room_id
            AND sc.day_of_week = TRIM(TO_CHAR($1::DATE, 'Day'))
            AND sc.start_time < $3
            AND sc.end_time > $2
        );
    `;
    const { rows } = await db.query(query, [date, startTime, endTime, minCapacity || 0]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Schedule APIs ---

// Get all schedules (for export & view)
app.get('/api/schedules', async (req, res) => {
  try {
    const query = `
      SELECT 
        sc.schedule_id,
        sec.name as section_name,
        c.name as course_name,
        c.code as course_code,
        t.first_name as teacher_first,
        t.last_name as teacher_last,
        sc.day_of_week,
        sc.start_time,
        sc.end_time,
        r.room_number
      FROM Schedule sc
      JOIN Sections sec ON sc.section_id = sec.section_id
      LEFT JOIN Courses c ON sc.course_id = c.course_id
      LEFT JOIN Teachers t ON sc.teacher_id = t.teacher_id
      LEFT JOIN Classrooms r ON sc.room_id = r.room_id
      ORDER BY sec.name, sc.day_of_week, sc.start_time
    `;
    const { rows } = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a new schedule entry
app.post('/api/schedule', async (req, res) => {
  const { section_id, course_id, teacher_id, room_id, day_of_week, start_time, end_time } = req.body;

  if (!section_id || !course_id || !teacher_id || !room_id || !day_of_week || !start_time || !end_time) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Validation 1: Room Conflict
    const roomConflict = await db.query(`
            SELECT 1 FROM Schedule 
            WHERE room_id = $1 
            AND day_of_week = $2
            AND start_time < $4
            AND end_time > $3
        `, [room_id, day_of_week, start_time, end_time]);

    if (roomConflict.rows.length > 0) return res.status(409).json({ error: 'Room is already occupied.' });

    // Validation 2: Section Conflict
    const sectionConflict = await db.query(`
            SELECT 1 FROM Schedule 
            WHERE section_id = $1
            AND day_of_week = $2
            AND start_time < $4
            AND end_time > $3
        `, [section_id, day_of_week, start_time, end_time]);

    if (sectionConflict.rows.length > 0) return res.status(409).json({ error: 'Section is busy.' });

    // Validation 3: Teacher Conflict
    const teacherConflict = await db.query(`
            SELECT 1 FROM Schedule 
            WHERE teacher_id = $1
            AND day_of_week = $2
            AND start_time < $4
            AND end_time > $3
        `, [teacher_id, day_of_week, start_time, end_time]);

    if (teacherConflict.rows.length > 0) return res.status(409).json({ error: 'Teacher is busy.' });

    // Insert
    await db.query(`
            INSERT INTO Schedule (section_id, course_id, teacher_id, room_id, day_of_week, start_time, end_time)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [section_id, course_id, teacher_id, room_id, day_of_week, start_time, end_time]);

    res.status(201).json({ message: 'Class scheduled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Data Management APIs ---

app.get('/api/sections', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM Sections ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/sections', async (req, res) => {
  const { name, year_level } = req.body;
  if (!name || !year_level) return res.status(400).json({ error: 'Missing name or year_level' });
  try {
    await db.query('INSERT INTO Sections (name, year_level) VALUES ($1, $2)', [name, year_level]);
    res.status(201).json({ message: 'Section added' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/courses', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM Courses ORDER BY code');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/courses', async (req, res) => {
  const { name, code } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'Missing name or code' });
  try {
    await db.query('INSERT INTO Courses (name, code) VALUES ($1, $2)', [name, code]);
    res.status(201).json({ message: 'Course added' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Teachers APIs
app.get('/api/teachers', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM Teachers ORDER BY last_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/teachers', async (req, res) => {
  const { first_name, last_name, email } = req.body;
  if (!first_name || !last_name) return res.status(400).json({ error: 'Missing required fields' });

  try {
    await db.query('INSERT INTO Teachers (first_name, last_name, email) VALUES ($1, $2, $3)', [first_name, last_name, email]);
    res.status(201).json({ message: 'Teacher added' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/rooms', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM Classrooms ORDER BY room_number');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
