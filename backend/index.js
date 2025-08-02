import express from 'express';
import mysql from 'mysql';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "nodejs_react"
});

// Test connection with database
db.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL database');
});

// Middleware
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173'
}));
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // Serving image files

// Multer configuration for upload images
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb("Error: Only images are allowed!");
    }
};

const upload = multer({ 
    storage,
    fileFilter 
});

// Test route
app.get("/", (req, res) => {
    res.json("Backend part!");
});

// Get all books
app.get("/books", (req, res) => {
    const q = "SELECT * FROM books";
    db.query(q, (err, data) => {
        if (err) return res.json(err);
        return res.json(data);
    });
});

// Upload + Add new book
app.post("/books", upload.single("cover"), (req, res) => {
    const title = req.body.title;
    const description = req.body.description;
    const price = req.body.price;
    const cover = req.file ? `/uploads/${req.file.filename}` : null;

    const q = "INSERT INTO books (`title`, `description`, `cover`, `price`) VALUES (?)";
    const values = [title, description, cover, price];

    db.query(q, [values], (err, data) => {
        if (err) return res.status(500).send(err);
        return res.status(200).json({ message: "Book added successfully", data });
    });
});

// Get single book
app.get("/books/:id", (req, res) => {
    const bookId = req.params.id;
    const q = "SELECT * FROM books WHERE id = ?";
    db.query(q, [bookId], (err, data) => {
        if (err) return res.json(err);
        return res.json(data[0]);
    });
});

// Update book
app.put("/books/:id", upload.single("cover"), (req, res) => {
    const bookId = req.params.id;
    const title = req.body.title;
    const description = req.body.description;
    const price = req.body.price;
    const cover = req.file ? `/uploads/${req.file.filename}` : req.body.cover;// If image is not changed, use saved image

    const q = "UPDATE books SET `title` = ?, `description` = ?, `price` = ?, `cover` = ? WHERE id = ?";
    const values = [title, description, price, cover];

    db.query(q, [...values, bookId], (err, data) => {
        if (err) return res.send(err);
        return res.json("Book has been updated successfully.");
    });
});

// Delete book
app.delete("/books/:id", (req, res) => {
    const bookId = req.params.id;
    const q = "DELETE FROM books WHERE id = ?";
    db.query(q, [bookId], (err, data) => {
        if (err) return res.send(err);
        return res.json("Book has been deleted successfully.");
    });
});

// Running server
app.listen(8800, () => {
    console.log('Server is running on http://localhost:8800');
});
