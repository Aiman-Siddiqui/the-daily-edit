# The Daily Edit

A responsive blogging application designed for discovering, reading, and sharing stories across a variety of interests.

The Daily Edit combines a warm, editorial-inspired interface with server-side rendering, dynamic content management, and image upload functionality.

## Live Demo

[Explore The Daily Edit](https://the-daily-edit-jscr.onrender.com)

The hosted application runs in read-only demo mode.
Full CRUD functionality and image uploads are available locally.

Note: Hosted on Render's free tier. The initial load may take up to a minute.

## Features

- Create, read, update, and delete blog posts (CRUD)
- Featured stories and latest posts
- Search posts by title, author, content, and category
- Filter posts by category
- Upload cover images or provide external image URLs
- Automatically assigned default cover images
- Server-side form validation
- File type and size validation
- Unique image filenames using UUID
- Reusable EJS templates and partials
- Responsive design

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript, EJS
- **Backend:** Node.js, Express.js
- **File Uploads:** Multer
- **Data Storage:** In-memory JavaScript array
- **Icons:** Lucide Icons
- **Version Control:** Git and GitHub

## Getting Started

### Clone the repository

```bash
git clone https://github.com/Aiman-Siddiqui/the-daily-edit.git
cd the-daily-edit
```

### Install dependencies

```bash
npm install
```

### Start the application

```bash
npm start
```

Open `http://localhost:3000` in your browser.

### Development mode

```bash
npm run dev
```

## Technical Highlights

- Server-side rendering using Express and EJS
- Dynamic routing and URL parameters
- CRUD operations through HTTP routes
- Reusable Express middleware
- Multipart form handling
- Server-side input validation
- Dynamic
