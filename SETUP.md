# AI Resume & Interview Prep App - Setup Instructions

## 📋 What You Need Before Starting

1. **Node.js** installed (version 16 or higher)
   - Check: Open terminal and run `node --version`
   - Download from: https://nodejs.org/

2. **MongoDB** (choose one option):
   - Option A: Install locally from https://www.mongodb.com/try/download/community
   - Option B: Use MongoDB Atlas (free cloud database) from https://www.mongodb.com/cloud/atlas

3. **OpenAI API Key**
   - Sign up at https://platform.openai.com/
   - Go to API Keys section
   - Create a new secret key
   - Copy and save it (you won't be able to see it again)

## 🎯 Setup Steps

### Step 1: Install Dependencies

Open terminal in the project folder:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies (open new terminal)
cd frontend
npm install
```

### Step 2: Configure Backend

In the `backend` folder:
1. Copy `.env.example` to `.env`
2. Edit `.env` file with your settings:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/airesume
JWT_SECRET=change_this_to_a_random_secret_key
JWT_EXPIRE=30d
OPENAI_API_KEY=your_openai_api_key_here
NODE_ENV=development
```

**Important Notes:**
- Replace `your_openai_api_key_here` with your actual OpenAI API key
- If using MongoDB Atlas, replace MONGODB_URI with your Atlas connection string
- Change JWT_SECRET to a random string for security

### Step 3: Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ You should see: "Server running on port 5000" and "MongoDB Connected"

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ You should see: "Local: http://localhost:3000"

### Step 4: Access the Application

Open your browser and go to: **http://localhost:3000**

## 🎮 How to Use

1. **Register an Account**
   - Click "Sign up"
   - Enter your name, email, and password
   - You'll be automatically logged in

2. **Explore Features**
   - **Dashboard**: See your overall statistics
   - **Resume ATS Checker**: Upload a PDF resume for AI analysis
   - **AI Mock Interview**: Practice interview questions with AI feedback
   - **Job Tracker**: Manage your job applications

## ✅ Verify Everything Works

Test each feature:
- [ ] Can register and login
- [ ] Can upload a resume (PDF)
- [ ] Can start an AI interview
- [ ] Can add a job application
- [ ] Dashboard shows your data

## ❌ Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB is running (if local)
- Check MONGODB_URI is correct
- For Atlas: check network access settings

### "OpenAI API error"
- Verify your API key is correct
- Check you have credits in OpenAI account
- No extra spaces in .env file

### "Port already in use"
- Backend: Change PORT in .env file
- Frontend: Vite will offer a different port

### "Module not found"
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 Project Structure

```
airesume/
├── backend/          # Node.js + Express API
│   ├── models/      # MongoDB schemas
│   ├── routes/      # API endpoints
│   ├── middleware/  # Auth middleware
│   ├── utils/       # OpenAI integration
│   └── server.js    # Main server file
│
└── frontend/        # React application
    └── src/
        ├── components/  # UI components
        ├── pages/       # Main pages
        ├── context/     # State management
        └── services/    # API calls
```

## 🚀 Ready to Deploy?

See [README.md](README.md) for deployment instructions to:
- Frontend → Vercel
- Backend → Render/Railway
- Database → MongoDB Atlas

## 💡 Tips

- Keep your OpenAI API key secret
- Don't commit `.env` file to git
- Test thoroughly before deployment
- Monitor API usage on OpenAI dashboard

## 📞 Need Help?

Check:
1. Browser console (F12) for frontend errors
2. Terminal output for backend errors
3. MongoDB connection status
4. OpenAI API key validity

Good luck with your AI Resume & Interview Prep App! 🎉
