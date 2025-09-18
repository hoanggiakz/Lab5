const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');

dotenv.config();
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json()); // để nhận JSON từ Postman
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Session & Cookie
app.use(cookieParser());
app.use(session({
  secret: "mySecretKey", // key bí mật để ký session ID
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 60000 } // 1 phút
}));

// Fake user để demo login
const fakeUser = { username: "admin", password: "123456", role: "admin" };

// ----------------- AUTH ROUTES -----------------

// POST login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === fakeUser.username && password === fakeUser.password) {
    req.session.user = { username: fakeUser.username, role: fakeUser.role };
    res.json({ message: "Login successful", session: req.session.user });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// Dashboard (chỉ truy cập được khi login)
app.get("/dashboard", (req, res) => {
  if (req.session.user) {
    res.json({
      message: `Welcome ${req.session.user.username}`,
      role: req.session.user.role
    });
  } else {
    res.status(403).json({ message: "Access denied, please login first" });
  }
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ message: "Error destroying session" });
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully" });
  });
});

// ----------------- MAIN ROUTES -----------------
app.get('/', (req, res) => {
  res.render('index');
});

// Import CRUD routes
const supplierRoutes = require('./routes/supplierRoutes');
const productRoutes = require('./routes/productRoutes');

app.use('/suppliers', supplierRoutes);
app.use('/products', productRoutes);

// ----------------- DATABASE -----------------
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/product_supplier_db';
mongoose.connect(mongoUri)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error(err));



  // GET /login (hiển thị form EJS)
app.get("/login", (req, res) => {
  res.render("login");
});

// POST /login (xử lý form submit)
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "123456") {
    req.session.user = { username: "admin", role: "admin" };
    return res.redirect("/dashboard"); // login thành công thì chuyển đến dashboard
  } else {
    return res.status(401).send("Invalid credentials. <a href='/login'>Try again</a>");
  }
});
app.get("/dashboard", (req, res) => {
  if (req.session.user) {
    res.send(`
      <h1>Welcome ${req.session.user.username}</h1>
      <p>Role: ${req.session.user.role}</p>
      <a href="/logout">Logout</a>
    `);
  } else {
    res.redirect("/login");
  }
});
app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send("Error destroying session");
    res.clearCookie("connect.sid");
    res.send("Logged out successfully. <a href='/login'>Login again</a>");
  });
});

// ----------------- SERVER -----------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
