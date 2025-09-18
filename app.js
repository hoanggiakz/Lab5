const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const methodOverride = require('method-override');
const bodyParser = require('body-parser');
const path = require('path');

const session = require("express-session");
const cookieParser = require("cookie-parser");


dotenv.config();
const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const supplierRoutes = require('./routes/supplierRoutes');
const productRoutes = require('./routes/productRoutes');

app.use(cookieParser());
app.use(session({
  secret: "mySecretKey", // key bí mật để ký session ID
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 60000 } // 1 phút
}));

// Route để tạo session
app.get("/login", (req, res) => {
  req.session.user = { name: "Gia", role: "admin" };
  res.send("Session created and cookie sent to client!");
});

// Route để kiểm tra session
app.get("/dashboard", (req, res) => {
  if (req.session.user) {
    res.send(`Welcome ${req.session.user.name}, role: ${req.session.user.role}`);
  } else {
    res.send("No session found, please login first!");
  }
});

// Route để hủy session
app.get("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send("Error destroying session");
    res.clearCookie("connect.sid");
    res.send("Logged out and session destroyed!");
  });
});

app.get('/', (req, res) => {
  res.render('index');
});

app.use('/suppliers', supplierRoutes);
app.use('/products', productRoutes);

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/product_supplier_db';
mongoose.connect(mongoUri)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
