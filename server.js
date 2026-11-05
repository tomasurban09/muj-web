const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const productRoutes = require("./routes/productRoutes");

app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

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
