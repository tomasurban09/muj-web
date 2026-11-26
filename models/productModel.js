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

  getById: (id) => getProducts().find((p) => p.id === id),

  create: (newProduct, owner) => {
    const products = getProducts();
    const product = {
      id: Date.now().toString(),
      name: newProduct.name,
      price: Number(newProduct.price),
      userId: owner.id,
      userName: owner.name
    };
    products.push(product);
    saveProducts(products);
    return product;
  },

  // smaže produkt jen tehdy, když patří danému uživateli
  deleteById: (id, userId) => {
    const products = getProducts();
    const filtered = products.filter((p) => !(p.id === id && p.userId === userId));
    saveProducts(filtered);
    return filtered.length !== products.length;
  },

  // smaže všechny produkty uživatele (při zrušení účtu)
  deleteByUserId: (userId) => {
    const products = getProducts();
    const filtered = products.filter((p) => p.userId !== userId);
    saveProducts(filtered);
    return products.length - filtered.length;
  }
};
