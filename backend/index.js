// backend/index.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();
const { connection } = require('./db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(bodyParser.json());

// ✅ Register
app.post('/register', async (req, res) => {
  const { username, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    await connection.query(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role]
    );
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await connection.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) return res.status(401).json({ error: 'User not found' });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get Patients
app.get('/patients', async (req, res) => {
  try {
    const [rows] = await connection.query('SELECT * FROM patients');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// Create new patient
app.post('/patients', async (req, res) => {
  const { name, dob, gender, contact, age, condition } = req.body;
  try {
    const [result] = await connection.query(
      'INSERT INTO patients (name, dob, gender, contact, age, condition) VALUES (?, ?, ?, ?, ?, ?)',
      [name, dob, gender, contact, age, condition]
    );
    res.status(201).json({ message: 'Patient added successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Update patient details
app.put('/patients/:id', async (req, res) => {
  const { id } = req.params;
  const { name, dob, gender, contact, age, condition } = req.body;
  try {
    await connection.query(
      'UPDATE patients SET name=?, dob=?, gender=?, contact=?, age=?, condition=? WHERE id=?',
      [name, dob, gender, contact, age, condition, id]
    );
    res.json({ message: 'Patient updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Delete patient
app.delete('/patients/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await connection.query('DELETE FROM patients WHERE id=?', [id]);
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

