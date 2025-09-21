CREATE DATABASE nurse_system;
USE nurse_system;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('doctor', 'nurse') NOT NULL
);

-- Patients table
CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    dob DATE,
    gender ENUM('male', 'female', 'other'),
    contact VARCHAR(100),
    age INT,
    condition TEXT,
    medication_history JSON,
    allocated_to INT,
    allocated_nurse_to INT,
    FOREIGN KEY (allocated_to) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (allocated_nurse_to) REFERENCES users(id) ON DELETE SET NULL
);
