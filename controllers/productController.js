const Product = require("../models/productModel");

exports.getAllProducts = (req, res) => {
  const products = Product.getAll();
  res.render("products/index", { title: "Seznam produktů", products });
};

exports.createProduct = (req, res) => {
  const { name, price } = req.body;
  if (name && price) {
    Product.create({ name, price });
  }
  res.redirect("/produkty");
};

exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  Product.deleteById(id);
  res.redirect("/produkty");
};
