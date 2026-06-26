# EduNest Documentation

EduNest is a full stack online learning platform (a Learning Management System). Students can browse a catalog, enrol in courses (free or paid), watch video lectures, take quizzes, track their progress, earn certificates, and review what they learn. Instructors can build and publish courses, post announcements, and see analytics. Admins can manage users, courses, categories, and blog content from a dedicated panel.

This document covers the whole project end to end: what it does, how it is built, how to set it up, how to run it, and a complete reference for the data models, the REST API, and the frontend.

---

## Table of contents

1. [Feature overview](#1-feature-overview)
2. [Technology stack](#2-technology-stack)
3. [How the system fits together](#3-how-the-system-fits-together)
4. [Project structure](#4-project-structure)
5. [Prerequisites and external accounts](#5-prerequisites-and-external-accounts)
6. [Environment variables](#6-environment-variables)
7. [Installation](#7-installation)
8. [Running the app locally](#8-running-the-app-locally)
9. [Seeding demo data](#9-seeding-demo-data)
10. [Authentication and authorization](#10-authentication-and-authorization)
11. [Data models](#11-data-models)
12. [REST API reference](#12-rest-api-reference)
13. [Frontend architecture](#13-frontend-architecture)
14. [Key flows explained](#14-key-flows-explained)
15. [Deployment](#15-deployment)
16. [Troubleshooting](#16-troubleshooting)
17. [Scripts reference](#17-scripts-reference)

---

## 1. Feature overview

The platform has three roles. Each role sees a different set of features.

**Student**
- Sign up with email plus a one time password (OTP) sent by email.
- Browse the catalog by category, search courses, and read course details.
- Add courses to a cart or a wishlist.
- Pay for courses through Razorpay, or enrol directly when a course is free.
- Watch video lectures with a built in player.
- Take quizzes and see scored results with explanations.
- Take personal notes against a video timestamp.
- Ask questions and comment under lectures.
- Track completion progress per course.
- Earn and view a course completion certificate.
- Rate and review courses.
- Write blog posts.

**Instructor**
- Create courses through a three step builder (course info, curriculum, publish).
- Add sections and lectures, including video, YouTube, quiz, and notes content types.
- Edit and delete courses.
- Post announcements to enrolled students.
- View an analytics dashboard (students enrolled, income, charts).

**Admin**
- View platform statistics (users, courses, revenue).
- Manage users (change role, activate or deactivate, delete).
- Manage courses across all instructors.
- Manage categories.
- Manage blog content.

**Shared across roles**
- Profile editing, display picture upload, password change, account deletion.
- In app notifications (enrolment, announcements, reviews, welcome, and more).
- Blog reading, liking, and commenting.
- Static pages: About, Contact, Careers, Teach, Privacy Policy, Terms of Service.

---

## 2. Technology stack

**Frontend**
- React 18 with Create React App (react-scripts 5).
- Redux Toolkit and React Redux for state.
- React Router v6 for routing.
- Tailwind CSS for styling.
- Axios for HTTP requests.
- React Hook Form for forms.
- React Hot Toast for notifications.
- Chart.js and Recharts for instructor analytics.
- Swiper for sliders, Video React for the player, React Markdown and Showdown for blog and notes rendering.

**Backend**
- Node.js with Express 4.
- MongoDB with Mongoose 8.
- JSON Web Tokens (JWT) for auth, bcryptjs for password hashing.
- Nodemailer for transactional email.
- OTP generator for signup verification codes.
- Helmet and express-rate-limit for basic hardening (loaded if installed).
- express-fileupload for handling uploads.

**Third party services**
- MongoDB Atlas for the database.
- Cloudinary for image and video storage.
- Razorpay for payments.
- Gmail SMTP (with an app password) for email.

---

## 3. How the system fits together

The project is a classic single page application backed by a REST API.

```
  Browser (React SPA, port 3000)
        |
        |  HTTP + JSON, JWT in Authorization header
        v
  Express API (Node, port 4000)  --->  MongoDB Atlas   (data)
        |                          --->  Cloudinary      (media)
        |                          --->  Razorpay        (payments)
        |                          --->  Gmail SMTP       (email)
        v
  REST routes under /api/v1
```

- The React app talks only to the Express API. It never touches the database directly.
- The API base path is `/api/v1`. The frontend reads this from `REACT_APP_BASE_URL`.
- Authentication uses a JWT. After login the token is stored in `localStorage` and sent as a `Bearer` token on protected requests. The server can also read it from a cookie or the request body.
- Media (thumbnails, lecture videos, profile pictures) is uploaded to Cloudinary, and only the resulting URL is saved in MongoDB.
- Payments run through Razorpay. The server creates an order, the browser completes the checkout, and the server verifies the payment signature before enrolling the student.

---

## 4. Project structure

The repository has two parts: the React app at the root and the Express server under `server`.

```
EduNest_Upgrade/
├── public/                     Static assets and the HTML shell
├── src/                        React application
│   ├── App.jsx                 Route definitions and role gating
│   ├── index.js                Store, Provider, Router, Toaster
│   ├── App.css                 Global styles
│   ├── assets/                 Images and logos
│   ├── components/
│   │   ├── Common/             Navbar, Footer, modal, buttons, rating
│   │   └── core/
│   │       ├── Auth/           Route guards and auth forms
│   │       ├── Catalog/        Course cards and sliders
│   │       ├── Course/         Public course detail pieces
│   │       ├── Dashboard/      The largest area (see below)
│   │       ├── HomePage/       Landing page sections
│   │       ├── ViewCourse/     The course player feature set
│   │       ├── AboutPage/      About page sections
│   │       └── ContactUsPage/  Contact form pieces
│   ├── data/                   Static config (nav links, footer, sidebar)
│   ├── hooks/                  Small reusable hooks
│   ├── pages/                  Top level routed pages
│   ├── reducer/                Root reducer (combines slices)
│   ├── services/
│   │   ├── apiConnector.js     Thin axios wrapper
│   │   ├── apis.js             All endpoint URLs
│   │   └── operations/         API call functions grouped by feature
│   ├── slices/                 Redux Toolkit slices
│   └── utils/                  Constants and formatters
│
├── server/                     Express API
│   ├── index.js                App setup, middleware, route mounting
│   ├── config/                 database, cloudinary, razorpay
│   ├── controllers/            Request handlers grouped by resource
│   ├── middleware/auth.js      JWT auth and role guards
│   ├── models/                 Mongoose schemas
│   ├── routes/                 Route definitions per resource
│   ├── mail/templates/         HTML email templates
│   ├── utils/                  mailSender, imageUploader, helpers
│   └── massiveSeed.js          Optional large seed script
│
├── package.json                Frontend dependencies and scripts
├── server/package.json         Backend dependencies and scripts
├── tailwind.config.js          Tailwind theme and colors
├── vercel.json                 SPA rewrite for Vercel
└── .env.example                Frontend env template
```

The dashboard area under `src/components/core/Dashboard` is the richest part of the UI. It contains the add course wizard (`AddCourse` with `CourseInformation`, `CourseBuilder`, and `PublishCourse` steps), the edit course flow, the cart, settings, instructor course tables and charts, the admin panel, blog management, notes, notifications, and the certificate viewer.

---

## 5. Prerequisites and external accounts

You need Node.js version 18 or newer. The project also runs on newer versions.

You will need four external service accounts. Each provides a few values that go into the environment files.

| Service | Why it is needed | What you get |
|---|---|---|
| MongoDB Atlas | The database | A connection string |
| Cloudinary | Image and video uploads | Cloud name, API key, API secret |
| Razorpay | Payments (test mode is fine) | A test key id and key secret |
| Gmail (app password) | OTP, password reset, receipts | An email address and a 16 character app password |

Notes on each:

- **MongoDB Atlas.** Create a free M0 cluster. Add a database user, then under Network Access allow your IP (or `0.0.0.0/0` for development). Copy the connection string from Connect, then Drivers.
- **Cloudinary.** The dashboard home page shows the cloud name, API key, and API secret.
- **Razorpay.** Stay in Test Mode. Generate a test key under Settings, then API Keys. The secret is shown only once.
- **Gmail app password.** Turn on 2 Step Verification on the Google account, then create an app password under Security, then App passwords. Use that 16 character value, not your normal password.

The minimum needed just to boot the server and log in with seeded accounts is the MongoDB connection string, a JWT secret, and a Razorpay key pair (the Razorpay client is created at startup, so its keys must be present). Email and uploads need their own keys before those features work.

---

## 6. Environment variables

There are two environment files. Neither is committed to git. Copy the templates and fill in real values.

### Backend: `server/.env`

```
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
MAIL_HOST=smtp.gmail.com
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_16_char_app_password
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
FOLDER_NAME=edunest
RAZORPAY_KEY=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_SECRET=your_razorpay_key_secret
FRONTEND_URL=http://localhost:3000
PORT=4000

# Admin account used by the create-admin seed route
ADMIN_EMAIL=admin@edunest.com
ADMIN_PASSWORD=Admin@1234
```

| Variable | Purpose |
|---|---|
| `MONGODB_URL` | MongoDB Atlas connection string (include a database name, for example `/edunest`) |
| `JWT_SECRET` | Secret used to sign and verify login tokens |
| `MAIL_HOST` | SMTP host, `smtp.gmail.com` for Gmail |
| `MAIL_USER` | The sending email address |
| `MAIL_PASS` | The Gmail app password (no spaces) |
| `CLOUD_NAME`, `API_KEY`, `API_SECRET` | Cloudinary credentials for uploads |
| `FOLDER_NAME` | Cloudinary folder for uploaded media |
| `RAZORPAY_KEY`, `RAZORPAY_SECRET` | Razorpay credentials, required at startup |
| `FRONTEND_URL` | Allowed origin for CORS in production |
| `PORT` | API port, defaults to 4000 |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by the create-admin seed route |

### Frontend: `.env` (project root)

```
REACT_APP_BASE_URL=http://localhost:4000/api/v1
REACT_APP_RAZORPAY_KEY=rzp_test_xxxxxxxxxxxxxx
```

| Variable | Purpose |
|---|---|
| `REACT_APP_BASE_URL` | Base URL of the API, including `/api/v1` |
| `REACT_APP_RAZORPAY_KEY` | The same Razorpay key id used on the backend |

A tip on connection strings: the short `mongodb+srv://` form relies on a DNS SRV lookup. On some restricted networks that lookup is blocked. If you hit that, use the long standard form (`mongodb://host1,host2,host3/...` with the replica set name), which lists the database hosts directly and avoids SRV.

---

## 7. Installation

Clone the repository, then install dependencies for both the frontend and the backend.

```bash
# from the project root, install the frontend
npm install

# install the backend
cd server
npm install
cd ..
```

Then create the two environment files described above.

```bash
cp .env.example .env                # then fill it in
cp server/.env.example server/.env  # then fill it in
```

---

## 8. Running the app locally

Use two terminals.

**Terminal 1, the backend:**

```bash
cd server
npm run dev      # uses nodemon and restarts on change
# or: npm start  # plain node
```

On a healthy start you will see:

```
Cloudinary connected
EduNest server running on port 4000
DB Connection Success
```

**Terminal 2, the frontend:**

```bash
npm start
```

The app opens at `http://localhost:3000` and talks to the API on `http://localhost:4000`.

To build the frontend for production:

```bash
npm run build    # output goes to the build folder
```

---

## 9. Seeding demo data

The cluster starts empty. The seed routes create categories, demo accounts, courses, blogs, and notifications. With the backend running, open these URLs in a browser (they are plain GET requests):

| URL | What it creates |
|---|---|
| `http://localhost:4000/api/v1/seed` | 4 categories, 3 demo accounts, 5 published courses with sections and lectures |
| `http://localhost:4000/api/v1/seed/create-admin` | A standalone admin account from the env values |
| `http://localhost:4000/api/v1/seed/blogs` | About 15 blog posts (needs the demo admin and instructor to exist first) |
| `http://localhost:4000/api/v1/seed/notifications` | A few demo notifications for the demo student |

The seed routes are safe to run more than once. They skip records that already exist.

**Demo accounts** created by the seed:

| Role | Email | Password |
|---|---|---|
| Admin | admin@edunest.com | Admin@1234 |
| Instructor | instructor@edunest.com | Demo@1234 |
| Student | student@edunest.com | Demo@1234 |

These accounts skip the OTP step, so they let you log in even before email is configured.

For testing Razorpay in test mode, use card `4111 1111 1111 1111`, any future expiry date, and any 3 digit CVV.

---

## 10. Authentication and authorization

**Signup is a two step flow.**

1. The client calls `POST /auth/sendotp` with the email. The server rejects it if the email is already registered, otherwise it generates a 6 digit OTP, stores it (with a 5 minute expiry), and emails it.
2. The client calls `POST /auth/signup` with all the signup fields plus the OTP. The server compares the OTP with the most recent one for that email, hashes the password, creates an empty profile, and creates the user. Signup does not return a token, so the client logs in afterward.

**Login** verifies the password with bcrypt, signs a JWT containing the email, the user id, and the account type (valid for 24 hours), sets it as an httpOnly cookie, and also returns it so the client can store it.

**The auth middleware** reads the token from a cookie, the request body, or the `Authorization: Bearer` header, verifies it, and attaches the decoded payload to the request.

**Role guards** (`isStudent`, `isInstructor`, `isAdmin`) run after auth. They look the user up fresh in the database and check the account type. Because the role is read from the database on each request, a role change takes effect immediately.

**On the frontend**, three wrapper components protect routes:
- `PrivateRoute` renders its children only when a token is present, otherwise it redirects to login.
- `OpenRoute` is the opposite. It keeps logged in users away from login and signup.
- `AdminRoute` requires both a token and an admin account type.

Client side guards control what the user sees. The backend guards are the real enforcement.

---

## 11. Data models

All models live in `server/models`. Relationships use Mongoose references. Note that the User model is registered with the lowercase name `user` and CourseProgress with `courseProgress`, which is why references to them use those lowercase strings.

### User
The central account record.

| Field | Type | Notes |
|---|---|---|
| firstName, lastName | String | required |
| email | String | required |
| password | String | required, stored hashed |
| accountType | String | one of Admin, Student, Instructor |
| active, approved | Boolean | default true |
| additionalDetails | ref Profile | required |
| courses | [ref Course] | courses the user owns or is enrolled in |
| courseProgress | [ref courseProgress] | progress documents |
| wishlist | [ref Course] | saved courses |
| token, resetPasswordExpires | String, Date | password reset |
| image | String | avatar URL |

Timestamps are enabled.

### Profile
Extra profile details, referenced by the user.

| Field | Type |
|---|---|
| gender | String |
| dateOfBirth | String |
| about | String |
| contactNumber | Number |

### Category
A course category, shown in the catalog.

| Field | Type |
|---|---|
| name | String, required |
| description | String |
| courses | [ref Course] |

### Course
A single course.

| Field | Type | Notes |
|---|---|---|
| courseName, courseDescription | String | |
| instructor | ref user | required |
| whatYouWillLearn | String | |
| courseContent | [ref Section] | the curriculum |
| ratingAndReviews | [ref RatingAndReview] | |
| price | Number | |
| thumbnail | String | Cloudinary URL |
| tag | [String] | required |
| category | ref Category | |
| studentsEnroled | [ref user] | enrolled students |
| instructions | [String] | |
| status | String | Draft or Published |
| createdAt | Date | |

### Section
A chapter inside a course.

| Field | Type |
|---|---|
| sectionName | String |
| subSection | [ref SubSection] |

### SubSection
A single lecture. It supports four content types.

| Field | Type | Notes |
|---|---|---|
| title, description | String | |
| timeDuration | String | |
| videoUrl | String | for uploaded video |
| contentType | String | video, youtube, quiz, or notes (default video) |
| youtubeVideoId | String | for youtube content |
| quiz | object | questions plus a passing score |
| notes | String | markdown or HTML |

The quiz object holds an array of questions (each with a prompt, options, a correct answer index, and an explanation) and a passing score that defaults to 60 percent.

### CourseProgress
Tracks a student's progress in a course.

| Field | Type | Notes |
|---|---|---|
| courseID | ref Course | |
| userId | ref user | |
| completedVideos | [ref SubSection] | lectures marked complete |
| quizResults | [object] | per quiz score, pass flag, attempts, last attempt time |

### RatingAndReview
A course review.

| Field | Type |
|---|---|
| user | ref user, required |
| rating | Number, required |
| review | String, required |
| course | ref Course, required |

### Comment
Threaded questions and answers under lectures (separate from blog comments).

| Field | Type | Notes |
|---|---|---|
| courseId | ref Course | required |
| subsectionId | ref SubSection | null means a course level comment |
| user | ref user | required |
| text | String | required |
| parentId | ref Comment | null means top level, otherwise a reply |
| likes | [ref user] | |
| isInstructorReply, isEdited, isPinned | Boolean | |
| timestamp | Number | optional video timestamp |

### StudentNote
A personal note a student takes against a video.

| Field | Type |
|---|---|
| userId | ref user, required |
| courseId | ref Course, required |
| subsectionId | ref SubSection |
| content | String, required |
| timestamp | Number |

### Blog
A blog post. Comments here are embedded, not the standalone Comment model.

| Field | Type | Notes |
|---|---|---|
| title, content | String | required |
| excerpt | String | auto generated from content if empty |
| category | String | a plain string, not a reference |
| tags | [String] | |
| author | ref user | required |
| thumbnail | String | |
| likes | [ref user] | |
| comments | [embedded] | each with a user, content, and timestamp |
| status | String | published or draft |
| views | Number | incremented on read |

### Announcement
An instructor message to a course's students.

| Field | Type |
|---|---|
| courseId | ref Course, required |
| instructor | ref user, required |
| title, message | String, required |
| readBy | [ref user] |

### Notification
An in app notification. It auto deletes after 90 days through a TTL index.

| Field | Type | Notes |
|---|---|---|
| recipient | ref user | required |
| type | String | enrollment, announcement, course_review, course_published, welcome, payment, or blog_comment |
| title, message | String | required |
| link | String | where the notification points |
| isRead | Boolean | default false |
| metadata | Mixed | extra data |

### OTP
A short lived signup verification code. It auto deletes after 5 minutes through a TTL index.

| Field | Type |
|---|---|
| email | String, required |
| otp | String, required |
| createdAt | Date, expires in 5 minutes |

---

## 12. REST API reference

The base path is `/api/v1`. The guard column lists the middleware that protects each route. Routes with no guard are public.

### Auth (`/auth`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/auth/sendotp` | none | Send a signup OTP by email |
| POST | `/auth/signup` | none | Create an account with the OTP |
| POST | `/auth/login` | none | Log in and receive a token |
| POST | `/auth/changepassword` | auth | Change the current password |
| POST | `/auth/reset-password-token` | none | Email a password reset link |
| POST | `/auth/reset-password` | none | Set a new password from the link |

### Profile (`/profile`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| GET | `/profile/getUserDetails` | auth | Current user details |
| GET | `/profile/getEnrolledCourses` | auth | Courses the user is enrolled in |
| PUT | `/profile/updateProfile` | auth | Update profile details |
| PUT | `/profile/updateDisplayPicture` | auth | Upload a new avatar |
| GET | `/profile/instructorDashboard` | auth, instructor | Instructor analytics |
| POST or DELETE | `/profile/deleteProfile` | auth | Delete the account |

### Course (`/course`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/course/createCourse` | auth, instructor | Create a course |
| POST | `/course/editCourse` | auth, instructor | Edit a course |
| POST | `/course/addSection` | auth, instructor | Add a section |
| POST | `/course/updateSection` | auth, instructor | Update a section |
| POST | `/course/deleteSection` | auth, instructor | Delete a section |
| POST | `/course/addSubSection` | auth, instructor | Add a lecture |
| POST | `/course/updateSubSection` | auth, instructor | Update a lecture |
| POST | `/course/deleteSubSection` | auth, instructor | Delete a lecture |
| GET | `/course/getInstructorCourses` | auth, instructor | The instructor's courses |
| POST or DELETE | `/course/deleteCourse` | auth, instructor | Delete a course |
| GET | `/course/getAllCourses` | none | All published courses |
| POST | `/course/getCourseDetails` | none | Public course details (no video URLs) |
| POST | `/course/getFullCourseDetails` | auth | Full details including video URLs |
| POST | `/course/updateCourseProgress` | auth, student | Mark a lecture complete |
| POST | `/course/getProgressPercentage` | auth, student | Get progress for a course |
| POST | `/course/submitQuiz` | auth, student | Submit and grade a quiz |
| POST | `/course/createCategory` | auth, admin | Create a category |
| GET | `/course/showAllCategories` | none | List categories |
| POST | `/course/getCategoryPageDetails` | none | Catalog page data for a category |
| POST | `/course/createRating` | auth, student | Add a review |
| GET | `/course/getReviews` | none | All reviews |
| GET | `/course/getAverageRating` | none | Average rating for a course |
| GET | `/course/getLatestCourses` | none | Newest published courses |
| GET | `/course/getFeaturedCourses` | none | Featured (scored) courses |
| GET | `/course/search` | none | Search courses |

### Payment (`/payment`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/payment/capturePayment` | auth, student | Create a Razorpay order |
| POST | `/payment/verifyPayment` | auth, student | Verify the signature and enrol |
| POST | `/payment/enrollFree` | auth, student | Enrol in a free course |
| POST | `/payment/sendPaymentSuccessEmail` | auth, student | Email a payment receipt |

### Admin (`/admin`, all routes require auth and admin)

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/stats` | Dashboard statistics |
| GET | `/admin/users` | List all users |
| GET | `/admin/courses` | List all courses |
| GET | `/admin/categories` | List all categories |
| POST | `/admin/delete-user` | Delete a user |
| POST | `/admin/delete-course` | Delete a course |
| POST | `/admin/add-category` | Add a category |
| POST | `/admin/delete-category` | Delete a category |
| POST | `/admin/change-role` | Change a user's role |
| POST | `/admin/user-status` | Activate or deactivate a user |

(Older DELETE and PUT variants of the delete and role routes are also present for compatibility.)

### Blog (`/blog`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| GET | `/blog/getAllBlogs` | none | List blogs (supports category and search) |
| GET | `/blog/getBlogDetails/:blogId` | none | One blog, increments views |
| POST | `/blog/createBlog` | auth | Create a blog |
| POST | `/blog/editBlog` | auth | Edit (author or admin) |
| DELETE | `/blog/deleteBlog` | auth | Delete (author or admin) |
| POST | `/blog/toggleLike` | auth | Like or unlike |
| POST | `/blog/addComment` | auth | Comment |
| DELETE | `/blog/deleteComment` | auth | Delete a comment (owner or admin) |
| GET | `/blog/myBlogs` | auth | The user's own blogs |

### Comments (`/comments`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| GET | `/comments/` | Get comments for a lecture or course |
| POST | `/comments/add` | Add a comment or reply |
| POST | `/comments/edit` | Edit a comment |
| POST | `/comments/delete` | Delete a comment |
| POST | `/comments/like` | Like or unlike |
| POST | `/comments/pin` | Pin or unpin (instructor) |

### Announcements (`/announcements`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| POST | `/announcements/create` | Create an announcement |
| GET | `/announcements/` | Announcements for a course |
| POST | `/announcements/read` | Mark one read |
| POST | `/announcements/delete` | Delete one |

### Notes (`/notes`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| POST | `/notes/save` | Save a note |
| GET | `/notes/` | Get notes |
| POST | `/notes/delete` | Delete a note |

### Wishlist (`/wishlist`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| POST | `/wishlist/toggle` | Add or remove a course |
| GET | `/wishlist/` | Get the wishlist |

### Certificate (`/certificate`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| GET | `/certificate/check` | Check eligibility |
| POST | `/certificate/generate` | Generate a certificate |

### Notifications (`/notifications`, all require auth)

| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications/` | List notifications |
| POST | `/notifications/mark-read` | Mark one read |
| POST | `/notifications/mark-all-read` | Mark all read |

### Contact (`/reach`)

| Method | Path | Guard | Purpose |
|---|---|---|---|
| POST | `/reach/contact` | none | Submit the contact form |

### Seed (`/seed`, public)

| Method | Path | Purpose |
|---|---|---|
| GET | `/seed/` | Seed categories, accounts, and courses |
| GET | `/seed/create-admin` | Create the admin account |
| GET | `/seed/blogs` | Seed blog posts |
| GET | `/seed/notifications` | Seed demo notifications |

The seed routes are convenient for setup but they are unauthenticated. Disable or remove them before exposing the API publicly.

---

## 13. Frontend architecture

### State management

The store is built with Redux Toolkit and combines six slices. Persistence is hand rolled with `localStorage` rather than a persistence library, and only the auth token and the cart are persisted.

| Slice | Holds | Persisted |
|---|---|---|
| auth | signup data, loading flag, token | token |
| profile | the logged in user, loading flag | no |
| course | the add or edit course wizard state | no |
| cart | cart items, total, item count | yes |
| viewCourse | the player's section data, completed lectures, totals | no |
| notification | notifications and the unread count | no |

### Service layer

`apiConnector.js` is a small wrapper around axios with the signature `apiConnector(method, url, body, headers, params)`. It does not attach the token automatically. Each operation adds the `Authorization` header when needed. All endpoint URLs live in `apis.js`, grouped by feature.

The functions that perform the calls live in `services/operations`, grouped by area:

| File | Responsibility |
|---|---|
| authAPI.js | Send OTP, signup, login, logout, password reset |
| profileAPI.js | User details, enrolled courses, instructor data |
| courseDetailsAPI.js | All course, section, and lecture operations, plus progress and ratings |
| studentFeaturesAPI.js | The Razorpay buy flow and free enrolment |
| SettingsAPI.js | Display picture, profile, password, account deletion |
| blogAPI.js | Blog list, detail, create, like, comment |
| announcementAPI.js | Create and fetch announcements |
| pageAndComponntDatas.js | Catalog page data |

### Routing

Routes are defined in `App.jsx`. Public routes (home, about, contact, blog, catalog, course details, and the static pages) are open. Login, signup, and password routes are wrapped in `OpenRoute`. The dashboard and the course player are wrapped in `PrivateRoute`, and individual dashboard routes are gated by account type inside the element. A catch all route renders a styled 404 page.

### Pages

| Page | Purpose |
|---|---|
| Home | Landing page with featured and latest courses |
| About, Careers, Teach | Marketing pages |
| PrivacyPolicy, TermsOfService | Legal pages |
| Contact | Contact form |
| Catalog | Courses in a category |
| CourseDetails | Public course page with the buy panel |
| SearchResults | Search output |
| Blog, BlogDetails | Blog list and a single post |
| Login, Signup, VerifyEmail | Auth pages |
| ForgotPassword, UpdatePassword | Password reset |
| Dashboard | Authenticated shell with the sidebar |
| ViewCourse | The enrolled course player shell |
| Error | The 404 page |

### Notable component groups

- **AddCourse** is a three step wizard: course information, the curriculum builder, and publish.
- **ViewCourse** holds the video player, the section sidebar, the comments section, student notes, and the review modal.
- **AdminPanel** holds the admin dashboard and blog management.
- **Settings** holds profile editing, the display picture changer, the password form, and account deletion.

---

## 14. Key flows explained

### Buying a course

1. The student adds courses to the cart and clicks Buy.
2. The frontend loads the Razorpay script and calls `capturePayment`, which sums the prices and creates a Razorpay order.
3. The Razorpay checkout opens in the browser. The student pays (with the test card in test mode).
4. On success the frontend calls `verifyPayment` with the order id, payment id, and signature.
5. The server recomputes the signature with the Razorpay secret. If it matches, it enrols the student: it adds the student to each course, creates a progress document, adds the courses to the user, sends an enrolment email, and creates a notification.
6. A receipt email can be sent through `sendPaymentSuccessEmail`.

Free courses skip Razorpay and use `enrollFree` directly.

### Course progress and quizzes

- Marking a lecture complete calls `updateCourseProgress`, which finds or creates the progress document and adds the lecture id to the completed list.
- Submitting a quiz calls `submitQuiz`, which grades the answers against the correct answer indexes, computes a percentage against the passing score, keeps the best score while counting attempts, and marks the lecture complete if the student passes. The response includes per question results and explanations.

### Email

Email uses Nodemailer with the Gmail SMTP settings. Templates live in `server/mail/templates` and cover email verification, course enrolment, payment success, password updates, and contact form replies. Without valid mail credentials, signup OTP and reset emails will not be delivered.

### Media uploads

Thumbnails, lecture videos, and profile pictures are uploaded to Cloudinary through the helper in `server/utils/imageUploader.js`. The Cloudinary URL is stored on the relevant document.

---

## 15. Deployment

A common setup is the backend on Render and the frontend on Vercel.

**Backend on Render**
1. Push the repository to GitHub.
2. Create a Web Service. Set the root directory to `server`.
3. Build command `npm install`, start command `npm start`.
4. Add every variable from `server/.env`.
5. Set `FRONTEND_URL` to the deployed frontend URL.
6. Set `NODE_ENV=production`.

**Frontend on Vercel**
1. Import the repository. The framework is Create React App.
2. Build command `npm run build`, output directory `build`.
3. Add `REACT_APP_BASE_URL` (the Render URL plus `/api/v1`) and `REACT_APP_RAZORPAY_KEY`.
4. The included `vercel.json` rewrites all paths to `index.html` so client side routing works.

**After deploying**
- Confirm the production origin is allowed by CORS in `server/index.js`.
- Run the seed routes once if you want demo data, then consider disabling them.
- Switch to live Razorpay keys only when you are ready to take real payments.

---

## 16. Troubleshooting

**The backend exits at startup.**
The Razorpay client is created when the server loads, so `RAZORPAY_KEY` and `RAZORPAY_SECRET` must be set. Without them the process stops with a message about a missing key id.

**The database will not connect.**
- Make sure your current IP is allowed under Atlas Network Access (use `0.0.0.0/0` for development).
- If you see a DNS SRV error such as `querySrv ECONNREFUSED`, your network is blocking the SRV lookup that `mongodb+srv://` needs. Switch to the long standard connection string that lists the hosts directly.
- If the connection opens at the TCP level but still fails during the handshake, the network may be blocking or proxying the database port. A mobile hotspot or a VPN usually gets around this. This is a network issue, not a code or credential issue.

**OTP email never arrives.**
Check the Gmail app password (not the normal password), confirm 2 Step Verification is on, and look in the spam folder. The seeded demo accounts let you log in without email.

**Uploads fail.**
Confirm the three Cloudinary values are correct.

**Payments fail in test mode.**
Use the test card `4111 1111 1111 1111`, any future expiry, and any CVV, and confirm the test key matches in both environment files.

---

## 17. Scripts reference

**Frontend (run from the project root)**

| Command | What it does |
|---|---|
| `npm start` | Start the development server on port 3000 |
| `npm run build` | Build the production bundle into `build` |
| `npm test` | Run the test runner (no test files are present yet) |

**Backend (run from `server`)**

| Command | What it does |
|---|---|
| `npm run dev` | Start with nodemon and auto restart |
| `npm start` | Start with plain node |

---

*This document describes the EduNest platform as built. Keep the environment files private, and rotate any secret that has ever been shared.*
