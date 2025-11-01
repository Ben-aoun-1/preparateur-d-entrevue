# Quick Start Guide

Get your Interview Simulator running in 5 minutes!

## Prerequisites

- [Node.js 18+](https://nodejs.org/) installed
- [PostgreSQL](https://www.postgresql.org/download/) installed (or use a cloud provider)
- OpenAI API key (get one at [platform.openai.com](https://platform.openai.com/api-keys))

## Step 1: Configure Environment

Open `.env.local` and replace the placeholder values:

```bash
# Replace this with your actual OpenAI API key
OPENAI_API_KEY=sk-your-actual-key-here

# Update with your PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/interview_simulator?schema=public"
```

## Step 2: Set Up Database

```bash
# Create the database (if using PostgreSQL locally)
createdb interview_simulator

# Run migrations to create tables
npx prisma migrate dev --name init

# Verify Prisma client is generated
npx prisma generate
```

## Step 3: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## Testing the Application

### Test Text Mode (Cheaper for Testing)

1. Click "Text Mode" card
2. Select a job role (e.g., "Software Engineer (Frontend)")
3. Click "Start Interview"
4. Type an answer to the first question
5. Click "Submit Answer"
6. Review your feedback with scores
7. Continue through all 5 questions
8. View your complete interview summary

### Test Voice Mode

1. Click "Voice Mode" card
2. Select a job role
3. Click "Start Interview"
4. **Allow microphone permissions** when prompted
5. Wait for the question to be read aloud
6. Click the microphone button to record your answer
7. Click stop when done
8. Preview and submit your recording
9. Wait for feedback to be read aloud
10. Continue through the interview

## Common Issues & Solutions

### ❌ "OPENAI_API_KEY environment variable is not set"

**Solution**: Make sure you've updated `.env.local` with your actual API key.

### ❌ "Database connection failed"

**Solutions**:
1. Verify PostgreSQL is running: `pg_isready`
2. Check your DATABASE_URL is correct
3. Try connecting manually: `psql "your-database-url"`
4. Create the database if it doesn't exist: `createdb interview_simulator`

### ❌ "Microphone not working"

**Solutions**:
1. Check browser permissions (click the lock icon in address bar)
2. Try a different browser (Chrome/Firefox/Edge work best)
3. For localhost, HTTP is okay; for production, you NEED HTTPS

### ❌ "Module not found" errors

**Solution**:
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npx prisma generate
```

### ❌ Build errors

**Solution**:
```bash
# Test the build
npm run build

# If it fails, check the error and fix TypeScript issues
npm run lint
```

## Cost Monitoring

### Track Your OpenAI Usage

1. Go to https://platform.openai.com/usage
2. Monitor your spending
3. Set up spending limits if needed

### Estimated Costs

With a $5 OpenAI credit:
- **Text mode**: ~1,500 interviews ($0.003 each)
- **Voice mode**: ~60 interviews ($0.078 each)

**Tips to Save Money**:
- Test with text mode first (much cheaper!)
- Use voice mode sparingly during development
- Monitor your usage regularly

## Project Structure

```
interview-simulator/
├── app/
│   ├── api/              # All API routes
│   ├── interview/[id]/   # Interview session pages
│   ├── history/          # Interview history
│   └── page.tsx          # Landing page
├── components/           # React components
├── lib/                  # Utilities (Prisma, OpenAI, utils)
├── prisma/              # Database schema & migrations
└── types/               # TypeScript types
```

## Development Tips

### View Database

```bash
# Open Prisma Studio to browse data
npx prisma studio
```

### Reset Database

```bash
# Reset all data (useful for testing)
npx prisma migrate reset
```

### Check Build

```bash
# Test production build
npm run build
npm start
```

## Next Steps

1. ✅ Test both text and voice modes
2. ✅ Try different job roles
3. ✅ Complete a full interview
4. ✅ Check interview history page
5. ✅ View interview summary
6. 🚀 **Deploy to Railway** (see [DEPLOYMENT.md](./DEPLOYMENT.md))

## Need Help?

- 📖 Full documentation: [README.md](./README.md)
- 🚀 Deployment guide: [DEPLOYMENT.md](./DEPLOYMENT.md)
- 🐛 Issues: Check the Troubleshooting section in README.md

## What's Next?

Once everything works locally:

1. **Push to GitHub**:
```bash
git remote add origin <your-github-repo-url>
git push -u origin master
```

2. **Deploy to Railway**: Follow [DEPLOYMENT.md](./DEPLOYMENT.md)

3. **Share your app**: Get a live URL and start testing!

Happy interviewing! 🎤
