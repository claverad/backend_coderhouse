const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 8081;
const productLists = require("./products");
const carts = require("./carts");

// Middleware para parsear JSON
app.use(express.json());

// Funciones helper para guardar datos
const saveProducts = () => {
    const content = `const productLists = ${JSON.stringify(productLists, null, 4)};\n\nmodule.exports = productLists;`;
    fs.writeFileSync(path.join(__dirname, "products.js"), content, "utf8");
};

const saveCarts = () => {
    const content = `const carts = ${JSON.stringify(carts, null, 4)};\n\nmodule.exports = carts;`;
    fs.writeFileSync(path.join(__dirname, "carts.js"), content, "utf8");
};



app.get("/api/products/", (req, res) => {
    res.json(productLists);
});

app.get("/api/products/:id", (req, res) => {
    const productId = parseInt(req.params.id);
    const product = productLists.find((product) => product.id === productId);
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: "Producto no encontrado en el catálogo." });
    }
});

app.post("/api/products", (req, res) => {
    const newProduct = req.body;
    console.log(newProduct);
    productLists.push({ id: productLists.length + 1, ...newProduct });
    saveProducts();
    res.status(201).json(newProduct);
});

app.delete("/api/products/:id", (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = productLists.findIndex((product) => product.id === productId);
    if (productIndex !== -1) {
        productLists.splice(productIndex, 1);
        saveProducts();
        res.status(204).send();
    } else {
        res.status(404).json({ message: "Producto no encontrado en el catálogo." });
    }
});

app.put("/api/products/:id", (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = productLists.findIndex((product) => product.id === productId);
    if (productIndex !== -1) {
        productLists[productIndex] = { ...productLists[productIndex], ...req.body };
        saveProducts();
        res.status(200).json(productLists[productIndex]);
    } else {
        res.status(404).json({ message: "Producto no encontrado en el catálogo." });
    }
});

// ===== RUTAS DE CARRITOS =====

// POST /api/carts - Crear un nuevo carrito
app.post("/api/carts", (req, res) => {
    const newCart = {
        id: carts.length + 1,
        products: []
    };
    carts.push(newCart);
    saveCarts();
    console.log(newCart);
    res.status(201).json(newCart);
});

// GET /api/carts - Listar todos los carritos (para debug)
app.get("/api/carts", (req, res) => {
    res.json(carts);
});

// GET /api/carts/:cid - Listar productos de un carrito específico
app.get("/api/carts/:cid", (req, res) => {
    const cartId = parseInt(req.params.cid);
    const cart = carts.find((cart) => cart.id === cartId);
    if (cart) {
        res.json(cart.products);
    } else {
        res.status(404).json({ message: "Carrito no encontrado." });
    }
});

// POST /api/carts/:cid/product/:pid - Agregar producto al carrito
app.post("/api/carts/:cid/product/:pid", (req, res) => {
    const cartId = parseInt(req.params.cid);
    const productId = parseInt(req.params.pid);

    const cart = carts.find((cart) => cart.id === cartId);
    if (!cart) {
        return res.status(404).json({ message: "Carrito no encontrado." });
    }

    // Verificar si el producto existe
    const product = productLists.find((p) => p.id === productId);
    if (!product) {
        return res.status(404).json({ message: "Producto no encontrado." });
    }

    // Verificar si el producto ya está en el carrito
    const existingProduct = cart.products.find((p) => p.product === productId);
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.products.push({
            product: productId,
            quantity: 1
        });
    }

    saveCarts();
    res.status(200).json(cart);
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
