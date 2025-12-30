# Production Deployment Guide

## Overview
This guide outlines the steps to deploy the Todo Web Application to production using Vercel or other preferred platforms.

## Prerequisites

### Environment Variables
Before deployment, ensure you have the following environment variables configured:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://your-deployment-url.vercel.app/api
DATABASE_URL=your_neon_database_url_here
JWT_SECRET=your_jwt_secret_here

# Better Auth Configuration (if implemented)
BETTER_AUTH_SECRET=your_better_auth_secret_here
BETTER_AUTH_URL=https://your-deployment-url.vercel.app

# Qdrant Configuration (if implemented for RAG)
QDRANT_URL=your_qdrant_url_here
QDRANT_API_KEY=your_qdrant_api_key_here

# Analytics (optional)
NEXT_PUBLIC_GA_ID=your_google_analytics_id_here
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn_here

# Other configuration
NODE_ENV=production
```

## Deployment Options

### Option 1: Deploy to Vercel (Recommended)

#### Using Vercel CLI
1. Install the Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Login to your Vercel account:
   ```bash
   vercel login
   ```

3. Navigate to the frontend directory and deploy:
   ```bash
   cd hackathon-todo/frontend
   vercel --prod
   ```

4. Configure environment variables in the Vercel dashboard or via CLI:
   ```bash
   vercel env pull .env.production
   ```

#### Using Git Integration
1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Go to [vercel.com](https://vercel.com) and connect your Git account
3. Import your project
4. Configure the build settings:
   - Build Command: `npm run build`
   - Output Directory: `out` (for static export) or leave empty for server-side rendering
   - Root Directory: `frontend`
5. Add your environment variables in the project settings
6. Deploy automatically on every push to the main branch

### Option 2: Self-Hosting

#### Frontend Deployment
1. Build the Next.js application:
   ```bash
   cd hackathon-todo/frontend
   npm run build
   npm run export  # This creates a static build in the 'out' directory
   ```

2. Serve the static files using your preferred web server (Nginx, Apache, etc.)

#### Backend Deployment
1. Ensure your Python backend is configured for production
2. Set up a production-ready ASGI server like uvicorn with gunicorn:
   ```bash
   pip install gunicorn uvicorn[standard]
   gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
   ```

3. Configure your reverse proxy (Nginx) to route API requests to the backend

## Configuration Files

### Vercel Configuration (vercel.json)
The project includes a `vercel.json` file that configures the deployment:

```json
{
  "version": 2,
  "name": "todo-app",
  "builds": [
    {
      "src": "frontend/next.config.js",
      "use": "@vercel/next",
      "config": {}
    },
    {
      "src": "backend/main.py",
      "use": "@vercel/python",
      "config": {}
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/backend/main.py"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/$1",
      "continue": true
    }
  ],
  "env": {
    "NEXT_PUBLIC_API_URL": "$NEXT_PUBLIC_API_URL",
    "DATABASE_URL": "$DATABASE_URL",
    "JWT_SECRET": "$JWT_SECRET"
  }
}
```

## Database Configuration

### Neon Database Setup
1. Create a new Neon project at [neon.tech](https://neon.tech)
2. Create a database and get the connection string
3. Set the `DATABASE_URL` environment variable to your Neon connection string
4. Run database migrations if needed

## Security Considerations

### HTTPS
- Ensure your domain is configured with HTTPS
- Vercel automatically provides HTTPS for vercel.app domains
- For custom domains, configure SSL certificates

### Environment Variables
- Never commit sensitive environment variables to version control
- Use different values for development, staging, and production
- Rotate secrets regularly

### API Security
- Implement rate limiting
- Use proper authentication and authorization
- Validate and sanitize all inputs
- Implement proper error handling without exposing sensitive information

## Monitoring and Analytics

### Performance Monitoring
- Set up error tracking (Sentry recommended)
- Monitor Core Web Vitals
- Track API response times
- Monitor database performance

### Analytics
- Configure Google Analytics for user behavior tracking
- Set up custom events for key user actions
- Monitor conversion funnels

## CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Run tests
        run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          github-token: ${{ secrets.GITHUB_TOKEN }}
          vercel-args: '--prod'
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
```

## Post-Deployment Checklist

- [ ] Verify all pages load correctly
- [ ] Test API endpoints
- [ ] Confirm authentication works
- [ ] Verify database connections
- [ ] Check error logging and monitoring
- [ ] Test mobile responsiveness
- [ ] Validate security headers
- [ ] Confirm analytics tracking
- [ ] Test form submissions and user flows
- [ ] Verify caching works as expected

## Rollback Plan

In case of issues after deployment:
1. Use Vercel's deployment history to rollback to a previous version
2. Monitor error logs for any issues
3. Have a communication plan to inform users if needed

## Maintenance

### Regular Tasks
- Monitor application performance
- Update dependencies regularly
- Review and rotate secrets
- Backup database regularly
- Monitor usage and scale as needed

### Performance Optimization
- Regularly review Core Web Vitals
- Optimize images and assets
- Monitor and optimize database queries
- Review and optimize API response times