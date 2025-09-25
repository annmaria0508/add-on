
## What This Project Does

This is a backend system where:
- You can add courses 
- Students can register and enroll in courses
- Students can give feedback about courses they took
- webpage form to submit feedback 

Node.js, Express and MongoDB was used for this assignment.

## Project Requirements 

-  Single file implementation (everything is in index.js)
-  All CRUD operations for courses, students and feedback
-  Course enrollment system 
-  HTML form for feedback submission
-  Proper validation (students must be enrolled before giving feedback)
-  Error handling with correct status codes

## How to Setup The Project

### Prerequisites 
You need these installed on your computer:
- Node.js 
- MongoDB (local implmentation)

### Installation Steps

1. **Clone or Download** this project

2. **Install the dependencies:**
   ```bash
   npm install
   ```
   This installs express and mongoose

3. **Make sure MongoDB is running** 
   - I just started it with `mongod` command
   - It should be running on localhost:27017

4. **Start the server:**
   ```bash
   npm start
   ```
   
   You should see:
   ```
   Connected to MongoDB
   Server running on port 3000
   Visit http://localhost:3000/feedback/form to submit feedback via form
   ```

## API Testing

### Using Postman (Recommended)


#### Step 1: Create a Course
- **Method**: POST
- **URL**: `http://localhost:3000/courses`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "title": "JavaScript Fundamentals",
  "code": "JS101", 
  "description": "Learn JavaScript from scratch"
}
```

#### Step 2: Create a Student
- **Method**: POST
- **URL**: `http://localhost:3000/students`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

#### Step 3: Enroll Student in Course
- **Method**: POST  
- **URL**: `http://localhost:3000/students/john@example.com/enroll`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "courseCode": "JS101"
}
```

#### Step 4: Submit Feedback
- **Method**: POST
- **URL**: `http://localhost:3000/feedback` 
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "studentEmail": "john@example.com",
  "courseCode": "JS101",
  "feedback": "Great course! Learned so much."
}
```

### Using the Web Form 

1. Go to: `http://localhost:3000/feedback/form`
2. Fill in the form with:
   - Student email: john@example.com
   - Course code: JS101  
   - Your feedback
3. Click Submit!

**Important**: Make sure the student exists and is enrolled in the course first.

## All the API Endpoints

### Courses
- `POST /courses` - Add new course
- `GET /courses` - List all courses
- `GET /courses/:code` - Get specific course
- `PUT /courses/:code` - Update course 
- `DELETE /courses/:code` - Delete course

### Students  
- `POST /students` - Add new student
- `GET /students` - List all students
- `POST /students/:email/enroll` - Enroll student in course
- `GET /students/:email/courses` - See what courses a student is enrolled in

### Feedback
- `POST /feedback` - Submit feedback
- `GET /feedback/:courseCode` - View all feedback for a specific course  
- `PUT /feedback/:id` - Update feedback
- `DELETE /feedback/:id` - Delete feedback

### HTML Form Page (Feedback)
- `GET /feedback/form` - The HTML form page


## Testing URLs 

After initial population via postman :
- http://localhost:3000/ - API info
- http://localhost:3000/courses - See all courses
- http://localhost:3000/students - See all students
- http://localhost:3000/feedback/[course_code] - See feedback for particular course
- http://localhost:3000/feedback/form - The feedback form.

## Database Structure

The app creates 3 collections in MongoDB:
- **courses** - stores course info  
- **students** - stores students and their enrolled courses
- **feedbacks** - stores the feedback submissions


## Files in This Project

```
project/
├── index.js          # All the code is here.
├── package.json      # Dependencies  
├── README.md         # Documentation
└── (node_modules/)   # Created after npm install
```

---

