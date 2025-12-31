-- Drop existing tables (Cascade deletes dependencies)
DROP TABLE IF EXISTS ExamSchedules CASCADE;
DROP TABLE IF EXISTS Schedule CASCADE;
DROP TABLE IF EXISTS LabSessionAssignments CASCADE;
DROP TABLE IF EXISTS Students CASCADE;
DROP TABLE IF EXISTS Classrooms CASCADE;
DROP TABLE IF EXISTS Sections CASCADE;
DROP TABLE IF EXISTS Courses CASCADE;
DROP TABLE IF EXISTS Teachers CASCADE;

-- Create Tables
CREATE TABLE Sections (
    section_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    year_level INT NOT NULL DEFAULT 1 -- e.g., 1, 2, 3, 4
);

CREATE TABLE Courses (
    course_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE -- e.g., 'CS101'
);

CREATE TABLE Teachers (
    teacher_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100)
);

CREATE TABLE Students (
    student_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    is_lab_assistant BOOLEAN DEFAULT FALSE,
    lab_assistant_capacity INT DEFAULT 0,
    section_id INT REFERENCES Sections(section_id)
);

CREATE TABLE LabSessionAssignments (
    assignment_id SERIAL PRIMARY KEY,
    assistant_student_id INT REFERENCES Students(student_id),
    session_date DATE NOT NULL
);

CREATE TABLE Classrooms (
    room_id SERIAL PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL,
    capacity INT NOT NULL,
    is_exam_venue BOOLEAN DEFAULT FALSE
);

CREATE TABLE Schedule (
    schedule_id SERIAL PRIMARY KEY,
    section_id INT REFERENCES Sections(section_id),
    course_id INT REFERENCES Courses(course_id),
    teacher_id INT REFERENCES Teachers(teacher_id),
    room_id INT REFERENCES Classrooms(room_id),
    day_of_week VARCHAR(20), -- e.g., 'Monday'
    start_time TIME,
    end_time TIME
);

CREATE TABLE ExamSchedules (
    exam_id SERIAL PRIMARY KEY,
    room_id INT REFERENCES Classrooms(room_id),
    exam_date DATE,
    start_time TIME,
    end_time TIME
);

-- Seed Data 

INSERT INTO Sections (name, year_level) VALUES 
('Section A', 1), 
('Section B', 2), 
('Section C', 3);

INSERT INTO Courses (name, code) VALUES
('Introduction to Programming', 'CS101'),
('Data Structures', 'CS201'),
('Database Systems', 'CS301'),
('Software Engineering', 'SE401');

INSERT INTO Teachers (first_name, last_name, email) VALUES
('Alan', 'Turing', 'alan@uni.edu'),
('Grace', 'Hopper', 'grace@uni.edu'),
('Ada', 'Lovelace', 'ada@uni.edu');

INSERT INTO Classrooms (room_number, capacity, is_exam_venue) VALUES 
('101', 40, TRUE),
('102', 25, FALSE),
('Hall A', 100, TRUE);

INSERT INTO Students (first_name, last_name, is_lab_assistant, lab_assistant_capacity, section_id) VALUES
('John', 'Doe', TRUE, 5, 1),
('Jane', 'Smith', TRUE, 3, 2),
('Alice', 'Johnson', FALSE, 0, 1),
('Bob', 'Brown', TRUE, 1, 3);

-- John has 1 assignment this week
INSERT INTO LabSessionAssignments (assistant_student_id, session_date) VALUES
(1, '2024-03-15');

-- Schedule for Section A (John) 
-- Occupied during Period 6 (14:30-15:30) on Friday with CS101, taught by Alan Turing
INSERT INTO Schedule (section_id, course_id, teacher_id, room_id, day_of_week, start_time, end_time) VALUES
(1, 1, 1, 1, 'Friday', '14:30:00', '15:30:00'); 

-- Schedule for Section B, Period 1 (08:30-09:30) on Monday with CS201, taught by Grace Hopper
INSERT INTO Schedule (section_id, course_id, teacher_id, room_id, day_of_week, start_time, end_time) VALUES
(2, 2, 2, 2, 'Monday', '08:30:00', '09:30:00');

-- Exam scheduled
INSERT INTO ExamSchedules (room_id, exam_date, start_time, end_time) VALUES
(1, '2024-06-10', '08:30:00', '11:30:00');
