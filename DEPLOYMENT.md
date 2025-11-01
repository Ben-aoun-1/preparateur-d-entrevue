# Deployment Guide

Complete guide to deploying the Interview Simulator to Railway.

## Prerequisites

- Railway account ([railway.app](https://railway.app))
- GitHub account
- OpenAI API key ($5 minimum for testing)
- Your code pushed to GitHub

## Step-by-Step Railway Deployment

### 1. Prepare Your Repository

Make sure all your code is committed and pushed to GitHub:

```bash
git add .
git commit -m "Ready for deployment"
git push origin master
```

### 2. Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Sign in with your GitHub account
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Choose your `interview-simulator` repository
6. Railway will start setting up your project

### 3. Add PostgreSQL Database

1. In your Railway project dashboard, click **"+ New"**
2. Select **"Database"**
3. Choose **"Add PostgreSQL"**
4. Railway will automatically:
   - Create a PostgreSQL database
   - Set the `DATABASE_URL` environment variable
   - Connect it to your service

### 4. Configure Environment Variables

1. Click on your service (the one with your code, not the database)
2. Go to the **"Variables"** tab
3. Click **"+ New Variable"**
4. Add the following variables:

```bash
OPENAI_API_KEY=sk-your-actual-openai-key-here
NODE_ENV=production
```

**Important**: Make sure to use your actual OpenAI API key!

### 5. Configure Build & Deploy Settings (Optional)

Railway should automatically detect your `railway.json` configuration. If you need to verify:

1. Go to **"Settings"** tab
2. Check **"Build Command"**: Should show from railway.json
3. Check **"Start Command"**: Should show from railway.json

The `railway.json` configures:
- Build: `npm install && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && npm start`

### 6. Deploy

1. Railway will automatically start deploying
2. Watch the build logs in the **"Deployments"** tab
3. The deployment process will:
   - Install dependencies
   - Generate Prisma client
   - Build Next.js app
   - Run database migrations
   - Start the server

### 7. Monitor Deployment

Watch for these key steps in the logs:

```
✓ Installing dependencies...
✓ Generating Prisma Client...
✓ Building Next.js application...
✓ Running migrations...
✓ Starting server...
```

### 8. Access Your Application

1. Once deployment is complete (✓ status), click on your service
2. Find the **"Domain"** section
3. Railway will provide a URL like: `your-app-name.up.railway.app`
4. Click to open your deployed application!

### 9. Test Your Application

1. Visit your Railway URL
2. Test text mode first (cheaper for testing):
   - Select "Text Mode"
   - Choose a job role
   - Start an interview
   - Answer a question
   - Verify you get feedback

3. Then test voice mode:
   - Select "Voice Mode"
   - Allow microphone permissions
   - Verify voice recording works
   - Check text-to-speech works

## Troubleshooting

### Database Connection Errors

**Problem**: "Database connection failed"

**Solution**:
1. Go to Railway dashboard
2. Check PostgreSQL service is running (green status)
3. Verify `DATABASE_URL` is set in your service variables
4. Check the logs for specific error messages

### OpenAI API Errors

**Problem**: "OpenAI API key invalid" or "Insufficient quota"

**Solution**:
1. Verify your OpenAI API key is correct
2. Check your OpenAI account billing: https://platform.openai.com/account/billing
3. Ensure you have at least $5 credit
4. Wait 5 minutes after adding credits for them to activate

### Build Failures

**Problem**: Build fails during deployment

**Solution**:
1. Check the build logs for specific errors
2. Common issues:
   - Missing dependencies: Verify `package.json`
   - Prisma errors: Check `schema.prisma` syntax
   - TypeScript errors: Fix any type errors locally first

**How to fix**:
```bash
# Test build locally first
npm run build

# If it works locally, commit and push
git add .
git commit -m "Fix build errors"
git push
```

### Migration Errors

**Problem**: "Migration failed" during deployment

**Solution**:
1. Railway runs `prisma migrate deploy` automatically
2. If migrations fail:
   - Check database is running
   - Verify migration files in `prisma/migrations/`
   - May need to reset database (use Railway dashboard)

### Voice Mode Not Working

**Problem**: Microphone not working or no audio playback

**Solution**:
1. **HTTPS Required**: Voice features ONLY work on HTTPS
   - Railway provides HTTPS automatically
   - Will NOT work on local HTTP (except localhost)
2. **Browser Permissions**:
   - Check microphone permissions in browser
   - Try different browser (Chrome/Firefox/Edge)
3. **Mobile Issues**:
   - Some mobile browsers have limited MediaRecorder support
   - Use desktop for best experience

## Post-Deployment Configuration

### Custom Domain (Optional)

1. Go to your service settings
2. Click **"Domains"** tab
3. Click **"+ Add Domain"**
4. Follow Railway's instructions to:
   - Add your custom domain
   - Configure DNS settings
   - SSL is automatic!

### Environment Variable Updates

To update environment variables after deployment:

1. Go to **"Variables"** tab
2. Edit or add variables
3. Save changes
4. Railway will automatically redeploy

### Database Backups

Railway PostgreSQL includes automatic backups:

1. Go to your PostgreSQL service
2. Click **"Data"** tab
3. You can export/backup data from here

### View Logs

To debug issues:

1. Click on your service
2. Go to **"Deployments"** tab
3. Click on latest deployment
4. View real-time logs

## Monitoring Costs

### Railway Costs
- **Free Tier**: $5 free credit (good for testing)
- **Pro Plan**: $20/month (includes more resources)
- Monitor usage in Railway dashboard

### OpenAI API Costs

Track your OpenAI usage:
1. Go to https://platform.openai.com/usage
2. Monitor your spend
3. Set spending limits

**Estimated costs with $5 budget**:
- Text mode: ~1,500 interviews
- Voice mode: ~60 interviews

## Scaling & Performance

### If You Get More Users

1. **Increase Resources**:
   - Railway: Upgrade to Pro plan
   - Database: Scale PostgreSQL if needed

2. **Monitor Performance**:
   - Check Railway metrics
   - Watch database connections
   - Monitor API response times

3. **Optimize Costs**:
   - Use caching for common questions
   - Implement rate limiting
   - Consider Redis for sessions

## Maintenance

### Regular Updates

```bash
# Update dependencies
npm update

# Test locally
npm run build
npm start

# Deploy
git add .
git commit -m "Update dependencies"
git push
```

### Database Migrations

When you update the schema:

```bash
# Create migration locally
npx prisma migrate dev --name description

# Push to GitHub
git add .
git commit -m "Add new database fields"
git push

# Railway will automatically run migrations on deploy
```

## Support & Help

- **Railway Docs**: https://docs.railway.app
- **Railway Discord**: Join for help
- **OpenAI Status**: https://status.openai.com
- **Project Issues**: Check your GitHub repo issues

## Security Best Practices

1. **Never commit** `.env.local` or `.env` files
2. **Rotate API keys** periodically
3. **Monitor usage** for unexpected spikes
4. **Set spending limits** on OpenAI account
5. **Review Railway logs** regularly for errors

## Success Checklist

- [ ] Code pushed to GitHub
- [ ] Railway project created
- [ ] PostgreSQL database added
- [ ] Environment variables configured
- [ ] Application deployed successfully
- [ ] Text mode tested and working
- [ ] Voice mode tested (microphone + TTS)
- [ ] Interview history displays correctly
- [ ] Summary page shows scores
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up

Your Interview Simulator is now live! 🎉
