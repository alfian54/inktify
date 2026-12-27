# Inktify

A publishing platform for serialized fiction. Writers create stories, add chapters with a rich-text editor, and publish them for anyone to read.

**Live demo:** [coming soon]

![Feed](docs/screenshots/feed.png)

## Features

- Sign up and log in with JWT authentication
- Write stories made of chapters, with a rich-text editor (bold, italic, headings, quotes, scene breaks)
- Draft and published states for both stories and chapters; drafts are visible only to their author
- Public feed with search by title or author and genre filtering
- Server-rendered story and chapter pages for fast loading and good SEO
- Author dashboard to create, edit and delete stories and chapters
- Responsive layout, with loading skeletons and press/hover feedback

## Screenshots

| Story page                                | Reader                                 |
| ----------------------------------------- | -------------------------------------- |
| ![Story page](docs/screenshots/story.png) | ![Reader](docs/screenshots/reader.png) |

| Editor                                 | Dashboard                                    |
| -------------------------------------- | -------------------------------------------- |
| ![Editor](docs/screenshots/editor.png) | ![Dashboard](docs/screenshots/dashboard.png) |

## Tech stack

**Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, TipTap
**Backend:** Node.js, Express, Mongoose
**Database:** MongoDB Atlas
**Auth and security:** JWT, bcrypt, sanitize-html, Helmet, express-rate-limit

## Getting started

You need Node.js 20 or newer and a MongoDB database (a free Atlas cluster works).

```bash
git clone https://github.com/alfian54/inktify.git
cd inktify
```

**Backend**

```bash
cd server
npm install
cp .env.example .env        # then fill in your values
npm run seed                # optional: sample users, stories and chapters
npm run dev                 # http://localhost:5000
```

**Frontend** (in a second terminal)

```bash
cd client
npm install
cp .env.example .env.local
npm run dev                 # http://localhost:3000
```

If you ran the seed script, you can log in with `eleanor@inktify.test`, `marcus@inktify.test` or `clara@inktify.test`, all with the password `password123`.

### Environment variables

| File                | Variable              | Purpose                                               |
| ------------------- | --------------------- | ----------------------------------------------------- |
| `server/.env`       | `MONGODB_URI`         | MongoDB connection string                             |
| `server/.env`       | `JWT_SECRET`          | Secret used to sign tokens                            |
| `server/.env`       | `CLIENT_URL`          | Allowed frontend origin(s) for CORS                   |
| `client/.env.local` | `NEXT_PUBLIC_API_URL` | Base URL of the API, e.g. `http://localhost:5000/api` |

## API overview

| Method        | Endpoint                              | Access                            |
| ------------- | ------------------------------------- | --------------------------------- |
| POST          | `/api/auth/signup`, `/api/auth/login` | Public, rate limited              |
| GET           | `/api/auth/me`                        | Logged in                         |
| GET           | `/api/story`                          | Public (search and genre filters) |
| GET           | `/api/story/mine`                     | Logged in                         |
| GET           | `/api/story/:slug`                    | Public (drafts: author only)      |
| POST          | `/api/story`                          | Logged in                         |
| PATCH, DELETE | `/api/story/:slug`                    | Story author                      |
| GET           | `/api/chapter/story/:storyId`         | Public (drafts: author only)      |
| GET           | `/api/chapter/:chapterId`             | Public (drafts: author only)      |
| POST          | `/api/chapter`                        | Story author                      |
| PATCH, DELETE | `/api/chapter/:chapterId`             | Story author                      |

## Design decisions

- **Ownership checks happen before any write.** Editing and deleting load the document, verify the author, and only then change it.
- **Chapter HTML is sanitized on the server** with an allowlist that matches exactly what the editor can produce, so stored content can't carry scripts.
- **Drafts return 404, not 403,** to anyone but the author, so a draft's existence isn't revealed.
- **The feed counts chapters in one aggregation query** instead of one query per story.
- **Story and chapter pages are server components,** so readers and search engines get fully rendered HTML.

## Project structure

```
inktify/
├── client/   Next.js app (pages, components, auth context, API client)
└── server/   Express API (models, controllers, routes, middleware, seed script)
```

## Roadmap

- Reorder chapters
- Autosave and an unsaved-changes warning in the editor
- Comments, bookmarks and reading progress
- Author profiles with avatars
- Automated tests
