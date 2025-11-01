# Interview Simulator

An AI-powered interview preparation platform that helps you practice and improve your interview skills with real-time feedback and evaluation.

## Features

- **Dual Mode Support**
  - **Text Mode**: Type your questions and answers for thoughtful, detailed responses
  - **Voice Mode**: Speak naturally in a real interview simulation with voice recognition and text-to-speech

- **10 Predefined Job Roles**
  - Software Engineer (Frontend, Backend, Full-Stack)
  - Product Manager
  - Data Analyst & Data Scientist
  - UX/UI Designer
  - Marketing Manager
  - Sales Representative
  - Customer Success Manager

- **AI-Powered Evaluation**
  - Structure Score (0-10)
  - Relevance Score (0-10)
  - Tone Score (0-10)
  - Overall Performance Score
  - Specific, actionable improvement suggestions

- **Complete Interview Flow**
  - 5 tailored questions per session
  - Immediate feedback after each answer
  - Comprehensive interview summary
  - Interview history tracking

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router) with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI GPT-3.5 Turbo, Whisper, and TTS
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Deployment**: Railway

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- OpenAI API key

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Update the `.env.local` file in the root directory with your credentials:

```bash
# OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Database URL (PostgreSQL)
DATABASE_URL="postgresql://username:password@localhost:5432/interview_simulator?schema=public"
```

### 3. Set Up the Database

Create a PostgreSQL database named `interview_simulator`, then run:

```bash
# Create and apply migrations
npx prisma migrate dev --name init

# Generate Prisma Client (already done via postinstall)
npx prisma generate
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Railway Deployment

### 1. Prerequisites

- Railway account ([railway.app](https://railway.app))
- GitHub repository with your code
- OpenAI API key

### 2. Deploy to Railway

1. **Create a New Project**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

2. **Add PostgreSQL Database**
   - Click "+ New"
   - Select "Database"
   - Choose "PostgreSQL"
   - Railway will automatically set `DATABASE_URL` environment variable

3. **Set Environment Variables**
   - Go to your service settings
   - Add the following variables:
     ```
     OPENAI_API_KEY=your_openai_api_key_here
     NODE_ENV=production
     ```

4. **Deploy**
   - Railway will automatically detect the `railway.json` configuration
   - It will run database migrations and deploy your app
   - Your app will be available at the Railway-provided URL

## Cost Estimation (OpenAI API)

### Text Mode
- ~$0.003 per interview (5 questions + 5 evaluations)

### Voice Mode
- ~$0.078 per interview
  - Voice transcription: ~$0.06 (Whisper)
  - Text-to-speech: ~$0.015 (TTS)
  - Question generation & evaluation: ~$0.003

**With $5 budget:**
- Text mode: 1,500+ interviews
- Voice mode: 60+ interviews

## Development Scripts

```bash
# Development
npm run dev                 # Start dev server

# Build
npm run build              # Build for production

# Database
npm run prisma:migrate     # Create and apply migration
npm run prisma:deploy      # Apply migrations (production)

# Production
npm start                  # Start production server
```

## Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is running
- Check firewall settings

### OpenAI API Errors
- Verify `OPENAI_API_KEY` is valid
- Check API quota and billing
- Ensure account has access to GPT-3.5, Whisper, and TTS

### Voice Recording Not Working
- Browser must support MediaRecorder API
- HTTPS required for microphone permissions
- Check browser microphone permissions

## License

MIT License - feel free to use this project for personal or commercial purposes.
