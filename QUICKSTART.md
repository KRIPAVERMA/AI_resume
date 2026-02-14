# 🚀 Quick Start Guide

## Step-by-Step Setup

### 1️⃣ Install MongoDB
- Download MongoDB Community Server from https://www.mongodb.com/try/download/community
- Install and start MongoDB service
- OR use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

### 2️⃣ Get OpenAI API Key
- Go to https://platform.openai.com/api-keys
- Create a new API key
- Copy and save it securely

### 3️⃣ Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/airesume
JWT_SECRET=my_secret_key_12345
JWT_EXPIRE=30d
OPENAI_API_KEY=sk-your-actual-api-key-here
NODE_ENV=development
```

Start backend:
```bash
npm run dev
```

✅ Backend should be running on http://localhost:5000

### 4️⃣ Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
```

Start frontend:
```bash
npm run dev
```

✅ Frontend should be running on http://localhost:3000

### 5️⃣ Test the Application
1. Open browser: http://localhost:3000
2. Click "Sign up" to create an account
3. Login with your credentials
4. Explore all 4 modules:
   - 📊 Dashboard
   - 📄 Resume ATS Checker
   - 🤖 AI Mock Interview
   - 🏢 Job Application Tracker

## 🐛 Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check MONGODB_URI in .env file
- For Atlas: ensure network access is configured

### OpenAI API Error
- Verify API key is correct
- Check if you have credits in your OpenAI account
- Ensure no extra spaces in .env file

### Port Already in Use
- Backend: Change PORT in .env
- Frontend: Vite will suggest another port

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📦 Production Deployment

### Backend (Render/Railway)
1. Push code to GitHub
2. Create new Web Service
3. Set environment variables
4. Deploy

### Frontend (Vercel)
1. Push code to GitHub
2. Import project to Vercel
3. Deploy automatically

### Database (MongoDB Atlas)
1. Create cluster
2. Get connection string
3. Update MONGODB_URI

## 🎯 Key Features to Test

1. **Authentication**
   - Register → Login → Logout

2. **Resume Checker**
   - Upload PDF → Get ATS score → View suggestions

3. **AI Interview**
   - Select role & difficulty → Answer question → Get feedback

4. **Job Tracker**
   - Add application → Edit status → Delete

5. **Dashboard**
   - View statistics → See charts → Track progress

## 💡 Tips

- Use Chrome DevTools to inspect network requests
- Check browser console for any errors
- Backend logs show in terminal
- Test with a real resume PDF
- Try different interview questions

## 🆘 Need Help?

Common issues:
- **CORS Error**: Check backend is running on port 5000
- **Login fails**: Check MongoDB connection
- **Upload fails**: Ensure file is PDF and under 5MB
- **AI not working**: Verify OpenAI API key

Happy coding! 🎉
