# 📅 Cal.com Clone — Scheduling Platform

A full-stack scheduling and booking web application inspired by [Cal.com](https://cal.com). Users can create event types, set their availability, and share public booking links — allowing others to seamlessly book time slots.

---

## 🚀 Live Demo

- **Frontend (Deployed):** `https://your-app.vercel.app`
- **Backend API:** `https://your-api.render.com`
- **GitHub Repository:** `https://github.com/your-username/cal-clone`

> Replace the above URLs with your actual deployed links before submission.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Database Setup & Seeding](#database-setup--seeding)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Assumptions](#assumptions)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## ✨ Features

### Core Features (Implemented)

| Feature | Description |
|---|---|
| **Event Types Management** | Create, edit, delete event types with title, description, duration, and a unique URL slug |
| **Availability Settings** | Set available days/times per week and configure your timezone |
| **Public Booking Page** | Calendar view with available time slots; booking form with name and email |
| **Double-Booking Prevention** | Booked slots are automatically removed from availability |
| **Booking Confirmation** | Confirmation page shown after successful booking |
| **Bookings Dashboard** | View upcoming and past bookings; cancel any booking |

### Bonus Features (Implemented)

- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Email notifications on booking confirmation and cancellation
- ✅ Buffer time between meetings
- ✅ Date overrides (block specific dates or set different hours)
- ✅ Rescheduling flow for existing bookings

---

## 🛠 Tech Stack

### Frontend
| Tool | Purpose |
|---|---|
| **Next.js 14** | React framework with App Router |
| **Tailwind CSS** | Utility-first CSS styling |
| **shadcn/ui** | Accessible, pre-built UI components |
| **React Hook Form** | Form state management and validation |
| **Zod** | Schema validation |
| **date-fns** | Date manipulation and formatting |
| **Axios** | HTTP client for API calls |

### Backend
| Tool | Purpose |
|---|---|
| **Node.js** | JavaScript runtime |
| **Express.js** | Web framework for REST API |
| **Prisma ORM** | Database access and migrations |
| **PostgreSQL** | Relational database |
| **nodemailer** | Email notifications |
| **date-fns-tz** | Timezone-aware date handling |

### Infrastructure
| Tool | Purpose |
|---|---|
| **Vercel** | Frontend deployment |
| **Render** | Backend deployment |
| **Neon / Supabase** | Managed PostgreSQL hosting |

---

## 📁 Project Structure

```
cal-clone/
├── frontend/                       # Next.js application
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                # Dashboard (event types list)
│   │   ├── event-types/
│   │   │   ├── new/page.tsx        # Create event type
│   │   │   └── [id]/edit/page.tsx  # Edit event type
│   │   ├── availability/
│   │   │   └── page.tsx            # Availability settings
│   │   ├── bookings/
│   │   │   └── page.tsx            # Bookings dashboard
│   │   └── [username]/
│   │       └── [slug]/
│   │           ├── page.tsx        # Public booking page
│   │           └── confirm/page.tsx # Booking confirmation
│   ├── components/
│   │   ├── ui/                     # shadcn/ui base components
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   └── Navbar.tsx
│   │   ├── event-types/
│   │   │   ├── EventTypeCard.tsx
│   │   │   └── EventTypeForm.tsx
│   │   ├── booking/
│   │   │   ├── CalendarPicker.tsx
│   │   │   ├── TimeSlotPicker.tsx
│   │   │   └── BookingForm.tsx
│   │   └── availability/
│   │       └── AvailabilityForm.tsx
│   ├── lib/
│   │   ├── api.ts                  # Axios instance & API helpers
│   │   └── utils.ts
│   └── public/
│
├── backend/                        # Express.js application
│   ├── src/
│   │   ├── index.ts                # Entry point
│   │   ├── routes/
│   │   │   ├── eventTypes.ts
│   │   │   ├── availability.ts
│   │   │   ├── bookings.ts
│   │   │   └── public.ts           # Public booking endpoints
│   │   ├── controllers/
│   │   │   ├── eventTypeController.ts
│   │   │   ├── availabilityController.ts
│   │   │   └── bookingController.ts
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── validate.ts
│   │   ├── services/
│   │   │   ├── slotService.ts      # Available time slot logic
│   │   │   └── emailService.ts     # Email notification logic
│   │   └── utils/
│   │       └── timeUtils.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🗃 Database Schema

The database uses **PostgreSQL** managed via **Prisma ORM**.

### Tables Overview

```
User
 └── EventType (1:many)
      └── Booking (1:many)
 └── Availability (1:many)
      └── AvailabilityOverride (1:many)
```

### Schema Detail

```prisma
model User {
  id           Int           @id @default(autoincrement())
  name         String
  email        String        @unique
  username     String        @unique
  timezone     String        @default("UTC")
  createdAt    DateTime      @default(now())

  eventTypes   EventType[]
  availability Availability[]
}

model EventType {
  id          Int       @id @default(autoincrement())
  userId      Int
  title       String
  description String?
  slug        String
  duration    Int               // in minutes
  bufferTime  Int       @default(0)  // in minutes
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())

  user        User      @relation(fields: [userId], references: [id])
  bookings    Booking[]

  @@unique([userId, slug])
}

model Availability {
  id        Int      @id @default(autoincrement())
  userId    Int
  dayOfWeek Int               // 0 = Sunday, 6 = Saturday
  startTime String            // "09:00"
  endTime   String            // "17:00"
  timezone  String

  user      User     @relation(fields: [userId], references: [id])
  overrides AvailabilityOverride[]
}

model AvailabilityOverride {
  id             Int          @id @default(autoincrement())
  availabilityId Int
  date           DateTime
  isBlocked      Boolean      @default(false)
  startTime      String?
  endTime        String?

  availability   Availability @relation(fields: [availabilityId], references: [id])
}

model Booking {
  id          Int      @id @default(autoincrement())
  eventTypeId Int
  bookerName  String
  bookerEmail String
  startTime   DateTime
  endTime     DateTime
  status      String   @default("confirmed")  // confirmed | cancelled | rescheduled
  cancelToken String   @unique @default(cuid())
  createdAt   DateTime @default(now())

  eventType   EventType @relation(fields: [eventTypeId], references: [id])
}
```

**Key Design Decisions:**
- `slug` is scoped to a user (unique per user, not globally), allowing different users to have the same slug.
- `bufferTime` is stored per event type for flexible configuration.
- `cancelToken` is a secure random token used in cancellation URLs — no auth needed for cancellations.
- `AvailabilityOverride` allows per-date blocking or custom hours without changing the weekly schedule.

---

## ⚙️ Getting Started

### Prerequisites

Ensure the following are installed on your machine:

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** v9+ (comes with Node.js)
- **PostgreSQL** v14 or higher — [Download](https://www.postgresql.org/download/) or use a cloud provider (Neon, Supabase)
- **Git**

---

### Environment Variables

#### Backend — `backend/.env`

Create the file by copying the example:

```bash
cp backend/.env.example backend/.env
```

Then fill in the values:

```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

# Server
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# Email (using Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password        # Use Gmail App Password, not your account password
EMAIL_FROM=your-email@gmail.com
```

#### Frontend — `frontend/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

### Backend Setup

```bash
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies
npm install

# 3. Generate Prisma client
npx prisma generate

# 4. Push schema to database (creates tables)
npx prisma db push

# 5. Seed the database with sample data
npx prisma db seed
```

---

### Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install
```

---

### Database Setup & Seeding

The seed script (`backend/prisma/seed.ts`) populates the database with:

- **1 default user** (pre-logged-in admin)
- **3 event types**: 15-minute quick call, 30-minute meeting, 60-minute deep dive
- **Availability**: Monday–Friday, 9:00 AM – 5:00 PM (IST)
- **3 sample bookings** (1 upcoming, 2 past)

To reset and re-seed:

```bash
cd backend
npx prisma migrate reset   # Drops all data and re-runs migrations + seed
```

---

## ▶️ Running the Application

### Development Mode

**Terminal 1 — Start Backend:**
```bash
cd backend
npm run dev
# Server running at http://localhost:5000
```

**Terminal 2 — Start Frontend:**
```bash
cd frontend
npm run dev
# App running at http://localhost:3000
```

### Production Build

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm start
```

---

## 📡 API Reference

Base URL: `http://localhost:5000/api`

### Event Types

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/event-types` | List all event types for the default user |
| `POST` | `/event-types` | Create a new event type |
| `GET` | `/event-types/:id` | Get a single event type |
| `PUT` | `/event-types/:id` | Update an event type |
| `DELETE` | `/event-types/:id` | Delete an event type |

### Availability

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/availability` | Get availability settings |
| `PUT` | `/availability` | Update availability settings |
| `POST` | `/availability/overrides` | Add a date override |
| `DELETE` | `/availability/overrides/:id` | Remove a date override |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/bookings` | List all bookings (upcoming & past) |
| `DELETE` | `/bookings/:id` | Cancel a booking (admin) |

### Public Booking (No Auth)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/public/:username/:slug` | Get event type info |
| `GET` | `/public/:username/:slug/slots?date=YYYY-MM-DD` | Get available slots for a date |
| `POST` | `/public/:username/:slug/book` | Create a booking |
| `GET` | `/public/cancel/:cancelToken` | Cancel a booking via token |

---

## 📌 Assumptions

1. **Single User / No Authentication:** The admin dashboard assumes a single, pre-authenticated default user (id: 1). No login/signup flow is implemented. The public booking page requires no authentication.

2. **Timezone Handling:** Available time slots are calculated in the host's configured timezone and displayed to the booker in that same timezone. Timezone conversion for the booker's local time is a planned improvement.

3. **Slot Calculation Logic:** Time slots are generated based on event duration + buffer time within available hours. Slots are 1:1 with event duration (no partial slot bookings).

4. **Default User Seeded:** The database is seeded with a default user (`admin@example.com`, username: `admin`) representing the logged-in admin.

5. **Email is Optional:** If SMTP credentials are not provided in `.env`, the app will still function — email sending will be silently skipped (no crash).

6. **Cancellation via Token:** Bookings can be cancelled by the booker using a secure token sent in the confirmation email — no login required.

7. **UI Design Reference:** The UI closely follows Cal.com's design patterns including the sidebar navigation, event type cards, and the two-column booking page layout.

---

## ⚠️ Known Limitations

- No multi-user support or authentication system
- No Google Calendar / external calendar sync
- Timezone is displayed in host's timezone only (no auto-conversion for booker)
- No recurring event support
- No file upload support for custom meeting assets

---

## 🔮 Future Improvements

- OAuth login (Google, GitHub)
- Google Calendar two-way sync
- SMS notifications via Twilio
- Stripe payments for paid events
- Team scheduling and round-robin assignments
- Webhook support for booking events
- Multi-language (i18n) support

---

## 📄 License

This project was created as part of a Scaler SDE Intern Fullstack Assignment. Not licensed for commercial use.

---

> Built with ❤️ using Next.js, Express.js, and PostgreSQL.
