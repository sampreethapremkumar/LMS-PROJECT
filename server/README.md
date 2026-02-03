# Faculty Elevate ERP Backend

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/faculty_elevate
JWT_SECRET=your_jwt_secret_key_here_change_in_production
```

3. Make sure MongoDB is running on your system

4. Seed the database with sample users:
```bash
node seedDatabase.js
```

5. Start the server:
```bash
npm run dev
```

## Sample Login Credentials

**Admin:**
- Email: gokulp2608@gmail.com
- Password: gokulp2608

**Teacher:**
- Email: teacher1@gmail.com
- Password: teacher1

**Student:**
- Email: student1@gmail.com
- Password: student1

## API Endpoints

### POST /api/auth/login
Login with email and password

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "role": "admin|teacher|student",
  "email": "user@example.com",
  "message": "Login successful"
}
```

### GET /health
Health check endpoint

## Database Collections

- `admins` - Admin users
- `teachers` - Teacher users  
- `students` - Student users

Each collection stores:
- email (string, unique)
- password (hashed)
- role (admin/teacher/student)
