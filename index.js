const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connection mongo 
mongoose.connect('mongodb://localhost:27017/course_enrollment', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});


const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String, required: true }
});

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  enrolledCourses: [{ type: String }] // array of course codes
});

const feedbackSchema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  courseCode: { type: String, required: true },
  feedback: { type: String, required: true }
});


const Course = mongoose.model('Course', courseSchema);
const Student = mongoose.model('Student', studentSchema);
const Feedback = mongoose.model('Feedback', feedbackSchema);



// POST to Add a new course
app.post('/courses', async (req, res) => {
  try {
    const { title, code, description } = req.body;
    
    if (!title || !code || !description) {
      return res.status(400).json({ error: 'Title, code, and description are required' });
    }

    const existingCourse = await Course.findOne({ code });
    if (existingCourse) {
      return res.status(400).json({ error: 'Course code must be unique' });
    }

    const course = new Course({ title, code, description });
    await course.save();
    
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET Listing all courses
app.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET course by its code
app.get('/courses/:code', async (req, res) => {
  try {
    const course = await Course.findOne({ code: req.params.code });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT updating course details
app.put('/courses/:code', async (req, res) => {
  try {
    const { title, description } = req.body;
    const course = await Course.findOneAndUpdate(
      { code: req.params.code },
      { title, description },
      { new: true, runValidators: true }
    );
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    
    res.json(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE remove a course
app.delete('/courses/:code', async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({ code: req.params.code });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



//Add a new student
app.post('/students', async (req, res) => {
  try {
    const { name, email } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ error: 'Student email must be unique' });
    }

    const student = new Student({ name, email, enrolledCourses: [] });
    await student.save();
    
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /students - List all students
app.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//Enroll student
app.post('/students/:email/enroll', async (req, res) => {
  try {
    const { courseCode } = req.body;
    const studentEmail = req.params.email;

    if (!courseCode) {
      return res.status(400).json({ error: 'Course code is required' });
    }

    // Verify course exist
    const course = await Course.findOne({ code: courseCode });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Find student and enroll
    const student = await Student.findOne({ email: studentEmail });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    //ifalready enrolled
    if (student.enrolledCourses.includes(courseCode)) {
      return res.status(400).json({ error: 'Student already enrolled in this course' });
    }

    student.enrolledCourses.push(courseCode);
    await student.save();

    res.json({ message: 'Student enrolled successfully', student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET  List all enrolled courses for a student
app.get('/students/:email/courses', async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.params.email });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ enrolledCourses: student.enrolledCourses });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



// POST Submit feedback
app.post('/feedback', async (req, res) => {
  try {
    const { studentEmail, courseCode, feedback } = req.body;

    if (!studentEmail || !courseCode || !feedback) {
      return res.status(400).json({ error: 'Student email, course code, and feedback are required' });
    }

    // Verify student exists
    const student = await Student.findOne({ email: studentEmail });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Verify student is enrolled in the course
    if (!student.enrolledCourses.includes(courseCode)) {
      return res.status(400).json({ error: 'Student must be enrolled in the course to submit feedback' });
    }

    const newFeedback = new Feedback({ studentEmail, courseCode, feedback });
    await newFeedback.save();

    res.status(201).json(newFeedback);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});




app.get('/feedback/form', (req, res) => {
  const htmlForm = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Submit Feedback</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; }
            .form-group { margin-bottom: 15px; }
            label { display: block; margin-bottom: 5px; font-weight: bold; }
            input, textarea { width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; }
            textarea { height: 100px; resize: vertical; }
            button { background-color: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
            button:hover { background-color: #0056b3; }
            .success { color: green; margin-top: 10px; }
            .error { color: red; margin-top: 10px; }
        </style>
    </head>
    <body>
        <h2>Submit Course Feedback</h2>
        <form action="/feedback" method="POST">
            <div class="form-group">
                <label for="studentEmail">Student Email:</label>
                <input type="email" id="studentEmail" name="studentEmail" required>
            </div>
            <div class="form-group">
                <label for="courseCode">Course Code:</label>
                <input type="text" id="courseCode" name="courseCode" required>
            </div>
            <div class="form-group">
                <label for="feedback">Feedback:</label>
                <textarea id="feedback" name="feedback" placeholder="Please share your feedback about the course..." required></textarea>
            </div>
            <button type="submit">Submit Feedback</button>
        </form>
    </body>
    </html>
  `;
  res.send(htmlForm);
});

// View all feedback for a course 
app.get('/feedback/:courseCode', async (req, res) => {
  try {
    const feedback = await Feedback.find({ courseCode: req.params.courseCode });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//Update feedback message
app.put('/feedback/:id', async (req, res) => {
  try {
    const { feedback } = req.body;
    
    if (!feedback) {
      return res.status(400).json({ error: 'Feedback text is required' });
    }

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { feedback },
      { new: true, runValidators: true }
    );

    if (!updatedFeedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    res.json(updatedFeedback);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

//Delete feedback
app.delete('/feedback/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found' });
    }
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Handle form submission 
app.post('/feedback', async (req, res) => {
  try {
    const { studentEmail, courseCode, feedback } = req.body;

    if (!studentEmail || !courseCode || !feedback) {
      return res.status(400).send(`
        <html><body>
          <h2>Error: All fields are required</h2>
          <a href="/feedback/form">Go back to form</a>
        </body></html>
      `);
    }

    // Verify student exists
    const student = await Student.findOne({ email: studentEmail });
    if (!student) {
      return res.status(404).send(`
        <html><body>
          <h2>Error: Student not found</h2>
          <a href="/feedback/form">Go back to form</a>
        </body></html>
      `);
    }

    // Verify student is enrolled in the course
    if (!student.enrolledCourses.includes(courseCode)) {
      return res.status(400).send(`
        <html><body>
          <h2>Error: Student must be enrolled in the course to submit feedback</h2>
          <a href="/feedback/form">Go back to form</a>
        </body></html>
      `);
    }

    const newFeedback = new Feedback({ studentEmail, courseCode, feedback });
    await newFeedback.save();

    res.send(`
      <html><body>
        <h2>Feedback submitted successfully!</h2>
        <p><strong>Student:</strong> ${studentEmail}</p>
        <p><strong>Course:</strong> ${courseCode}</p>
        <p><strong>Feedback:</strong> ${feedback}</p>
        <a href="/feedback/form">Submit another feedback</a>
      </body></html>
    `);
  } catch (error) {
    res.status(500).send(`
      <html><body>
        <h2>Error: ${error.message}</h2>
        <a href="/feedback/form">Go back to form</a>
      </body></html>
    `);
  }
});


app.get('/', (req, res) => {
  res.json({ 
    message: 'Course Enrollment & Feedback API',
    endpoints: {
      courses: 'GET/POST /courses, GET/PUT/DELETE /courses/:code',
      students: 'GET/POST /students, POST /students/:email/enroll, GET /students/:email/courses',
      feedback: 'POST /feedback, GET /feedback/:courseCode, PUT/DELETE /feedback/:id',
      form: 'GET /feedback/form'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT}/feedback/form to submit feedback via form`);
});