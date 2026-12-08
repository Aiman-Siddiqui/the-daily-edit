import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const app = express();
const port = process.env.PORT || 3000;
const demoMode = process.env.DEMO_MODE === "true";

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const uploadFolder = path.join(process.cwd(), "public", "uploads");
fs.mkdirSync(uploadFolder, { recursive: true });

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },

  filename: (req, file, cb) => {
    const extension = allowedTypes[file.mimetype];
    cb(null, randomUUID() + extension);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 6,
  },

  fileFilter: (req, file, cb) => {
    if (allowedTypes[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Please upload a JPG, PNG, WEBP, or GIF image."));
    }
  },
});

const posts = [
  {
    id: 1,
    title: "How I'm learning Web Development (And Loving it)",
    category: "technology",
    author: "The Daily Edit",
    content:
      "I have been developing new found love for web development and its surprisingly....",
    image: "/images/tech-story.jpg",
  },

  {
    id: 2,
    title: "My Go-To Healthy Breakfasts for Busy Mornings",
    category: "food",
    author: "Healthy Mom",
    content:
      "These are mine and family's loved breakfasts that doesnt take much effort and time....",
    image: "/images/food-story.jpg",
  },

  {
    id: 3,
    title: "A Weekend in the Hills: A Much Needed Reset",
    category: "travel",
    author: "The guy with the backpack",
    content:
      "Sometimes all you need is to go get lost in the nature and let it guide you....",
    image: "/images/travel-story.jpg",
  },

  {
    id: 4,
    title: "Simple Morning Ritual",
    category: "wellness",
    author: "Mr. Goal",
    content:
      "A few intentional habits, a calmer mind, and a more productive, happier me.",
    image: "/images/featured-story.jpg",
  },
];

const defaultImages = [
  "/images/featured-story.jpg",
  "/images/default-1.jpg",
  "/images/default-2.jpg",
  "/images/default-3.jpg",
  "/images/default-4.jpg",
];

let nextPostId = 5;

app.use((req, res, next) => {
  if (demoMode && req.method === "POST") {
    return res.status(403).send("This is a read-only portfolio demo.");
  }

  next();
});

app.get("/", (req, res) => {
  const featuredPost = posts[posts.length - 1];
  const latestPosts = posts.slice(0, -1);
  res.render("index.ejs", {
    featuredPost,
    latestPosts,
    pageTitle: "Home",
  });
});

app.get("/write", (req, res) => {
  res.render("write.ejs", {
    pageTitle: "Write Your Post",
  });
});

app.get("/posts/:id", (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((post) => post.id === postId);
  if (!post) {
    return res.status(404).send("Post not found :(");
  }

  res.render("post.ejs", {
    post,
    pageTitle: post.title,
  });
});

app.get("/posts/:id/edit", (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((post) => post.id === postId);
  if (!post) {
    return res.status(404).send("Post not found :(");
  }

  res.render("edit.ejs", {
    post,
    pageTitle: "Edit Post",
  });
});

app.get("/explore", (req, res) => {
  const category =
    typeof req.query.category === "string"
      ? req.query.category.toLowerCase()
      : "";

  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().toLowerCase()
      : "";

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      !category || post.category.toLowerCase() === category;

    const matchesSearch =
      !search ||
      post.title.toLowerCase().includes(search) ||
      post.content.toLowerCase().includes(search) ||
      post.author.toLowerCase().includes(search) ||
      post.category.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  res.render("explore.ejs", {
    filteredPosts,
    category,
    search,
    pageTitle: "Explore Posts",
  });
});

app.get("/about", (req, res) => {
  res.render("about.ejs", {
    pageTitle: "About",
  });
});

app.post("/posts", upload.single("imageFile"), (req, res) => {
  const randomImage = Math.floor(Math.random() * defaultImages.length);

  const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;

  const image =
    uploadedImage || req.body.image?.trim() || defaultImages[randomImage];

  const newPost = {
    id: nextPostId++,
    title: req.body.title,
    category: req.body.category,
    author: req.body.author,
    content: req.body.content,
    image: image,
  };

  posts.push(newPost);

  res.redirect("/");
});

app.post("/posts/:id/edit", upload.single("imageFile"), (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find((post) => post.id === postId);

  if (!post) {
    return res.status(404).send("Post not found :(");
  }

  post.title = req.body.title;
  post.author = req.body.author;
  post.category = req.body.category;
  post.content = req.body.content;

  const uploadedImage = req.file ? `/uploads/${req.file.filename}` : null;

  post.image = uploadedImage || req.body.image?.trim() || post.image;

  res.redirect(`/posts/${post.id}`);
});

app.post("/posts/:id/delete", (req, res) => {
  const postId = Number(req.params.id);
  const index = posts.findIndex((post) => post.id === postId);
  if (index === -1) {
    return res.status(404).send("Post not found :(");
  }
  posts.splice(index, 1);

  res.redirect("/");
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .send("Image is too large. Please choose a file under 5 MB.");
    }

    return res.status(400).send("Upload error: " + err.message);
  }

  if (err) {
    console.error(err);
    return res.status(400).send("Upload failed: " + err.message);
  }

  next();
});

app.listen(port, () => {
  console.log(`server has started on port: ${port}`);
});
