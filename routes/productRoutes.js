const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

router.get("/", productController.getAllProducts);
router.post("/add", productController.createProduct);
router.post("/delete/:id", productController.deleteProduct);

module.exports = router;
