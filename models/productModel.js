const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../products.json");

function getProducts() {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveProducts(products) {
  fs.writeFileSync(filePath, JSON.stringify(products, null, 2), "utf8");
}

module.exports = {
  getAll: () => getProducts(),
  
  create: (newProduct) => {
    const products = getProducts();
    const product = {
      id: Date.now().toString(),
      name: newProduct.name,
      price: Number(newProduct.price)
    };
    products.push(product);
    saveProducts(products);
    return product;
  },

  deleteById: (id) => {
    const products = getProducts();
    const filtered = products.filter(p => p.id !== id);
    saveProducts(filtered);
    return filtered.length !== products.length;
  }
};
