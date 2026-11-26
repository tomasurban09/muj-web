const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const { gate } = require("./middleware/auth");
const session = require("express-session");

app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 7 },
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.path = req.path;
  next();
});

app.use("/", authRoutes);
app.use(gate);

app.get("/", (req, res) => {
  res.render("index", {
    title: "Moje první Node.js stránka",
    message: "Vítej na mém webu!"
  });
});

app.get("/o-nas", (req, res) => {
  res.render("about", { title: "O nás" });
});

app.get("/kontakt", (req, res) => {
  res.render("contact", { title: "Kontakt" });
});

app.use("/produkty", productRoutes);


app.listen(PORT, () => {
  console.log(`Server běží na http://localhost:${PORT}`);
});



