# AWS Builders Chapter Website

A full-stack AWS Student Builder Group website for the University of Layyah, built with Next.js, React, Tailwind CSS, and AWS service integrations.

## Overview

This project is more than a landing page. It includes:

- Public website pages for chapter branding and community outreach
- Student login and session-based dashboard flow
- E-passport and profile-related APIs
- Events listing, RSVP, and attendance-related backend routes
- Admin panel for managing hero content, events, images, students, and notifications
- AWS-ready backend integration using DynamoDB, S3, Cognito, and SES client setup

## Main Features

### Public Website

- Home page with dynamic hero carousel
- Events page with filters and search
- Learning Hub page
- Team page
- Contact page

### Student Features

- Passport gateway
- Create passport flow
- Student login
- Dashboard
- E-passport page
- Profile and session sync APIs

### Admin Features

- Admin login
- Admin dashboard
- Hero section management
- Events management
- Image upload and image library
- Newsroom management
- Student management
- Notification tools
- RSVP and check-in related backend support

### AWS Integration

- DynamoDB for sessions and app data
- S3 for media and uploads
- Cognito client wiring for auth architecture
- SES client wiring for email workflows
- Local AWS emulation support for development

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- AWS SDK v3
- TypeScript and JavaScript mixed codebase

## Project Structure

```text
app/
  _components/        Reusable UI components
  admin/              Admin panel pages and tabs
  api/                Backend API routes
  contact/            Contact page
  create-passport/    Student passport creation
  dashboard/          Student dashboard
  epassport/          E-passport page
  events/             Events page
  learning-hub/       Learning resources page
  login/              Student login
  passport-gateway/   Entry point for passport flow
  team/               Team page
src/lib/
  aws-clients.js      AWS client setup
  admin-auth.js       Admin auth helper
  student-auth.js     Student auth helper
  email.js            Email helpers
scripts/
  seed.mjs            Seed/support script
  test-all.mjs        AWS emulator integration checks
```

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create local environment file

Create `.env.local` in the project root.

Common variables used by this project:

```env
IS_LOCAL_EMULATION=true
NEXT_PUBLIC_AWS_REGION=us-east-1
LOCAL_AWS_ENDPOINT=http://localhost:4566
MOCK_ACCESS_KEY_ID=mock_key
MOCK_SECRET_ACCESS_KEY=mock_secret
```

Note:

- `.env.local` is already ignored by `.gitignore`
- do not push real AWS credentials to GitHub

### 3. Run the app

On this Windows setup, use:

```bash
npm.cmd run dev
```

Then open [http://localhost:3000](http://localhost:3000)

## Available Scripts

```bash
npm.cmd run dev
npm.cmd run build
npm.cmd run lint
```

Useful project scripts:

```bash
node scripts/test-all.mjs
node scripts/test-api.mjs
node scripts/seed.mjs
```

## AWS / Local Emulation Notes

This project supports local AWS emulation.

Current integration setup includes:

- DynamoDB client
- S3 client
- Cognito Identity Provider client
- SES client

The client setup is defined in `src/lib/aws-clients.js`.

## API Areas

Main API groups available in the project:

- `app/api/auth/*`
- `app/api/admin/*`
- `app/api/events/*`
- `app/api/profile/*`
- `app/api/contact/*`
- `app/api/portfolio/upload/*`

## Quality Status

The codebase has already been checked with:

- `npm.cmd run lint`
- `npm.cmd run build`

## GitHub Push Guide

This folder is currently **not initialized as a Git repository** yet, so before pushing to GitHub run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Before pushing:

- make sure `.env.local` is not committed
- make sure no real AWS keys are hardcoded
- replace placeholder links and content if needed
- verify the app runs locally with `npm.cmd run dev`

## Recommended Repo Description

You can use this short GitHub description:

`AWS Builders Chapter website with student dashboard, admin panel, events system, and AWS service integration.`

## Author Notes

This project is designed as an AWS chapter/community platform with both public-facing pages and internal management tools. It is a strong portfolio project because it combines:

- UI/UX work
- full-stack routing
- session-based auth
- admin workflows
- cloud service integration
