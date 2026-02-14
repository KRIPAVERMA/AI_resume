# 🚀 AI Resume & Interview Prep App

A full-stack MERN application that helps job seekers improve their resumes, practice interviews with AI, and track job applications.

![Tech Stack](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)

## ✨ Features

### 📄 Resume ATS Checker
- Upload your resume in PDF format
- AI-powered ATS compatibility analysis
- Get instant scores (0-100)
- Identify missing keywords
- Receive actionable improvement suggestions

### 🤖 AI Mock Interview
- Choose your role (Frontend, Backend, Fullstack, ML, DevOps, Mobile)
- Select difficulty level (Easy, Medium, Hard)
- Get AI-generated interview questions
- Submit your answers
- Receive detailed feedback with scores
- Track your interview performance over time

### 📊 Dashboard Analytics
- View comprehensive statistics
- Track resume scores
- Monitor interview performance
- Visualize progress with charts
- See recent applications

### 🏢 Job Application Tracker
- Add and manage job applications
- Track application status (Applied, Interview, Rejected, Selected, Pending)
- Add notes for each application
- Filter by status
- View application history

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Chart.js** - Data visualization
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload
- **PDF-Parse** - PDF text extraction
- **OpenAI API** - AI analysis

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas account)
- OpenAI API key
- npm or yarn package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd airesume
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/airesume
# For production: mongodb+srv://<username>:<password>@cluster.mongodb.net/airesume

JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=30d

OPENAI_API_KEY=your_openai_api_key_here

NODE_ENV=development
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Running the Application

#### Start Backend Server
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

#### Start Frontend Development Server
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

## 📁 Project Structure

```
airesume/
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Resume.js
│   │   ├── Interview.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── resume.js
│   │   ├── interview.js
│   │   └── tracker.js
│   ├── utils/
│   │   └── openai.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── ResumeChecker.jsx
    │   │   ├── Interview.jsx
    │   │   └── Tracker.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Resume
- `POST /api/resume/upload` - Upload and analyze resume (Protected)
- `GET /api/resume/history` - Get resume analysis history (Protected)
- `GET /api/resume/:id` - Get single resume analysis (Protected)
- `DELETE /api/resume/:id` - Delete resume (Protected)

### Interview
- `POST /api/interview/question` - Generate interview question (Protected)
- `POST /api/interview/submit` - Submit answer for evaluation (Protected)
- `GET /api/interview/history` - Get interview history (Protected)
- `GET /api/interview/stats` - Get interview statistics (Protected)
- `GET /api/interview/:id` - Get single interview (Protected)

### Job Tracker
- `POST /api/tracker` - Add job application (Protected)
- `GET /api/tracker` - Get all applications (Protected)
- `GET /api/tracker/:id` - Get single application (Protected)
- `PUT /api/tracker/:id` - Update application (Protected)
- `DELETE /api/tracker/:id` - Delete application (Protected)
- `GET /api/tracker/stats/overview` - Get statistics (Protected)

## 🎨 Features in Detail

### Resume Analysis
The AI analyzes resumes based on:
- Technical keywords and skills
- Format and structure
- Achievement quantification
- Industry-standard terminology
- Readability and clarity

### Interview Evaluation
The AI evaluates answers based on:
- Technical accuracy
- Clarity of explanation
- Completeness
- Practical understanding
- Communication skills

## 🚢 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy the 'dist' folder to Vercel
```

### Backend (Render/Railway/Heroku)
```bash
cd backend
# Set environment variables on your hosting platform
# Deploy backend code
```

### Database (MongoDB Atlas)
- Create a MongoDB Atlas cluster
- Get connection string
- Update MONGODB_URI in environment variables

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Input validation
- File upload restrictions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Built as a portfolio project to showcase full-stack development skills.

## 🙏 Acknowledgments

- OpenAI for providing the AI capabilities
- MongoDB for the database
- The React and Node.js communities

## 📧 Contact

For questions or feedback, please reach out or create an issue.

---

**Note**: This is a portfolio project. Make sure to add your own OpenAI API key and configure the database connection before running the application.

## 🎯 Future Enhancements

- [ ] Email notifications
- [ ] Resume templates
- [ ] Interview practice recording
- [ ] More detailed analytics
- [ ] Export reports as PDF
- [ ] Mobile app version
- [ ] Social sharing features
- [ ] Calendar integration for interview dates
