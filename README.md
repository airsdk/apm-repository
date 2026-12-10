<p align="center">
    <a href="https://apm.airsdk.dev" rel="noopener" target="_blank">
        <img width="150" 
            src="https://raw.githubusercontent.com/airsdk/airsdk.dev/main/static/images/air-logo.png" 
            alt="AIR SDK logo">
    </a>
</p>

<h1 align="center">apm.airsdk.dev</h1>

<div align="center">
    Source for the apm.airsdk.dev site. The apm documentation, client and repository server for hosting packages for the `apm` client.
</div>

---

## Getting Started

This site is built with [NextJS](https://nextjs.org/) using React, TypeScript and prisma for data modelling. It is setup to use a mysql database but there is no direct requirement for this, any database can be configured to be the data source.

It currently uses Node v24 (see `.nvmrc`).

### Install

To setup your development environment download the code and then install the dependencies using npm

```bash
nvm use
npm install
```

### Setup

Setup the environment by connecting a database. Create a `.env` in the root of the project with the Prisma CLI connection string (`DATABASE_URL`) and the runtime MariaDB/MySQL adapter settings:

```
DATABASE_URL="mysql://USERNAME:PASSWORD@localhost:3306/apm_repository"
DATABASE_HOST="localhost"
DATABASE_USER="USERNAME"
DATABASE_PASSWORD="PASSWORD"
DATABASE_NAME="apm_repository"
```

To generate your initial prisma mappings run:

```bash
npx prisma generate
```

Prisma supports the native connection string format for PostgreSQL, MySQL and SQLite. See the documentation for all the [connection string options](https://pris.ly/d/connection-strings)

Populate the database with the correct database structure by running:

```bash
npx prisma db push
```

This will create all the required tables in the database.

### Running

To run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.



## Deploy (Vercel)

This repository is deployed on [Vercel](https://vercel.com/) as a Next.js application.

### Vercel Project Configuration

1. Import the repository into Vercel (the **Next.js** framework preset is detected automatically).
2. Configure the following **Environment Variables** in your Vercel project settings (for Production, Preview, and Development as needed):
   - `DATABASE_URL` — MySQL/MariaDB connection string used by Prisma CLI (`prisma generate` / migrations)
   - `DATABASE_HOST` — database hostname
   - `DATABASE_USER` — database username
   - `DATABASE_PASSWORD` — database password
   - `DATABASE_NAME` — database name
3. **Build & Install:** `package.json` includes `"postinstall": "prisma generate"`, so Vercel automatically generates the Prisma client during `npm install` before running `npm run build` (`next build`).

### Deploying & Running with the Vercel CLI

```bash
# Install Vercel CLI (once)
npm i -g vercel

# Link this directory to the Vercel project
vercel link

# Pull environment variables into .env.local (optional)
vercel env pull

# Run locally using the Vercel runtime
vercel dev

# Deploy a preview build
vercel

# Deploy to production
vercel --prod
```

To verify a production build locally before deploying:

```bash
npm run build
```

