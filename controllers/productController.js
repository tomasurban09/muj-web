const Product = require("../models/productModel");

exports.getAllProducts = (req, res) => {
  const products = Product.getAll();
  res.render("products/index", { title: "Seznam produktů", products });
};

exports.getProduct = (req, res) => {
  const product = Product.getById(req.params.id);
  if (!product) return res.status(404).send("Produkt nenalezen.");
  res.render("products/detail", { title: product.name, product });
};

exports.createProduct = (req, res) => {
  const { name, price } = req.body;
  if (name && price) {
    Product.create({ name, price }, req.session.user);
  }
  res.redirect("/produkty");
};

exports.deleteProduct = (req, res) => {
  Product.deleteById(req.params.id, req.session.user.id);
  res.redirect("/produkty");
};
