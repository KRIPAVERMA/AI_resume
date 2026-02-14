# 🚀 Installation Commands

## Quick Install (Copy & Paste)

### Backend Setup
```bash
cd backend
npm install
```

**Then create `.env` file with:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/airesume
JWT_SECRET=your_secret_key_here_change_me
JWT_EXPIRE=30d
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
```

### Frontend Setup
```bash
cd frontend
npm install
```

### Start Development Servers

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### Access the App
Open browser: **http://localhost:3000**

---

## Package Versions

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^8.0.3",
  "dotenv": "^16.3.1",
  "cors": "^2.8.5",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "multer": "^1.4.5-lts.1",
  "pdf-parse": "^1.1.1",
  "openai": "^4.24.1",
  "express-validator": "^7.0.1"
}
```

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.2",
  "chart.js": "^4.4.0",
  "react-chartjs-2": "^5.2.0",
  "react-toastify": "^9.1.3"
}
```

---

## Important Notes

1. ⚠️ **MongoDB**: Make sure MongoDB is installed and running
   - Download: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud)

2. 🔑 **OpenAI API Key**: Required for AI features
   - Get from: https://platform.openai.com/api-keys
   - Add credits to your account

3. 📝 **Environment Variables**: Don't forget to create `.env` file in backend folder

4. 🔒 **Security**: Change JWT_SECRET to a random string before deployment

---

## Verify Installation

✅ Backend running: http://localhost:5000
✅ Frontend running: http://localhost:3000
✅ MongoDB connected (check terminal output)
✅ Can register and login
✅ Can upload PDF resume
✅ Can start AI interview
✅ Can add job applications

---

## Common Issues

### "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Port already in use"
- Backend: Change PORT in .env
- Frontend: Vite will suggest another port

### "MongoDB connection failed"
- Start MongoDB service
- Check MONGODB_URI in .env

### "OpenAI API error"
- Verify API key is correct
- Check OpenAI account has credits

---

## Production Build

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Output in 'dist' folder
npm run preview  # Preview production build
```

---

🎉 **That's it! You're ready to go!**
