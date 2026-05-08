const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

const SECRET_KEY = 'laptop_ecommerce_secret_2026';

// ========== DATABASE ==========
const hashedAdminPassword = '$2a$10$rVgK8nXJqJqJqJqJqJqJqOqOqOqOqOqOqO';

let users = [
    {
        id: 1,
        username: 'admin',
        email: 'admin@laptopstore.com',
        password: hashedAdminPassword,
        role: 'admin',
        createdAt: new Date().toISOString()
    }
];

// Premium Laptop Collection - 15 Laptops from 9 Brands
let products = [
    { 
        id: 1,
        name: 'ASUS ROG Zephyrus G14',
        brand: 'ASUS',
        category: 'Gaming',
        price: 18999,
        originalPrice: 22999,
        stock: 15,
        rating: 4.8,
        reviews: 234,
        description: 'Ultra-compact gaming laptop with AMD Ryzen 9 and RTX 4060',
        specs: {
            processor: 'AMD Ryzen 9 7940HS',
            ram: '16GB DDR5',
            storage: '1TB SSD NVMe',
            graphics: 'NVIDIA RTX 4060 8GB',
            display: '14" QHD+ 165Hz',
            battery: '76Wh, 10 hours',
            weight: '1.65kg'
        },
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
        images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'],
        features: ['AniMe Matrix LED', 'ROG Intelligent Cooling', 'Dolby Atmos']
    },
    { 
        id: 2,
        name: 'ASUS ROG Strix Scar 18',
        brand: 'ASUS',
        category: 'Gaming',
        price: 32999,
        originalPrice: 37999,
        stock: 8,
        rating: 4.9,
        reviews: 156,
        description: 'Flagship gaming laptop with Intel i9 and RTX 4090',
        specs: {
            processor: 'Intel Core i9-13980HX',
            ram: '32GB DDR5',
            storage: '2TB SSD NVMe',
            graphics: 'NVIDIA RTX 4090 16GB',
            display: '18" ROG Nebula 240Hz',
            battery: '90Wh',
            weight: '3.1kg'
        },
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
        images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500'],
        features: ['ROG Intelligent Cooling', 'Dolby Vision', 'Mechanical Keyboard']
    },
    { 
        id: 3,
        name: 'Dell XPS 15',
        brand: 'Dell',
        category: 'Premium',
        price: 24999,
        originalPrice: 28999,
        stock: 12,
        rating: 4.7,
        reviews: 189,
        description: 'Elegant ultrabook with InfinityEdge display',
        specs: {
            processor: 'Intel Core i7-13700H',
            ram: '16GB DDR5',
            storage: '512GB SSD',
            graphics: 'NVIDIA RTX 4050 6GB',
            display: '15.6" 3.5K OLED Touch',
            battery: '86Wh, 12 hours',
            weight: '1.92kg'
        },
        image: 'https://images.unsplash.com/photo-1593642634443-44adaa06623a?w=500',
        images: ['https://images.unsplash.com/photo-1593642634443-44adaa06623a?w=500'],
        features: ['InfinityEdge Display', 'Carbon Fiber', 'Thunderbolt 4']
    },
    { 
        id: 4,
        name: 'Dell XPS 13 Plus',
        brand: 'Dell',
        category: 'Ultrabook',
        price: 18999,
        originalPrice: 21999,
        stock: 20,
        rating: 4.6,
        reviews: 245,
        description: 'Minimalist design with capacitive function row',
        specs: {
            processor: 'Intel Core i7-1360P',
            ram: '16GB LPDDR5',
            storage: '1TB SSD',
            graphics: 'Intel Iris Xe',
            display: '13.4" 4K UHD+ Touch',
            battery: '55Wh, 8 hours',
            weight: '1.24kg'
        },
        image: 'https://images.unsplash.com/photo-1593642632559-0c6d7fc62f89?w=500',
        images: ['https://images.unsplash.com/photo-1593642632559-0c6d7fc62f89?w=500'],
        features: ['Capacitive Touch', 'Haptic Trackpad', 'Modern Design']
    },
    { 
        id: 5,
        name: 'MacBook Pro 14" M3',
        brand: 'Apple',
        category: 'Premium',
        price: 29999,
        originalPrice: 34999,
        stock: 25,
        rating: 4.9,
        reviews: 567,
        description: 'Next-gen performance with M3 chip, perfect for creators',
        specs: {
            processor: 'Apple M3 Pro (12-core)',
            ram: '18GB Unified',
            storage: '512GB SSD',
            graphics: '18-core GPU',
            display: '14.2" Liquid Retina XDR',
            battery: 'Up to 18 hours',
            weight: '1.61kg'
        },
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'],
        features: ['M3 Chip', 'Liquid Retina XDR', 'Studio Quality Mic']
    },
    { 
        id: 6,
        name: 'MacBook Air 15" M2',
        brand: 'Apple',
        category: 'Ultrabook',
        price: 18999,
        originalPrice: 21999,
        stock: 30,
        rating: 4.8,
        reviews: 432,
        description: 'Incredibly thin and light, now with larger display',
        specs: {
            processor: 'Apple M2 (8-core)',
            ram: '8GB Unified',
            storage: '256GB SSD',
            graphics: '10-core GPU',
            display: '15.3" Liquid Retina',
            battery: 'Up to 18 hours',
            weight: '1.5kg'
        },
        image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500',
        images: ['https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=500'],
        features: ['MagSafe 3', '1080p Camera', 'Four Speakers']
    },
    { 
        id: 7,
        name: 'Lenovo Legion Pro 7i',
        brand: 'Lenovo',
        category: 'Gaming',
        price: 28999,
        originalPrice: 33999,
        stock: 10,
        rating: 4.8,
        reviews: 178,
        description: 'High-performance gaming laptop with AI tuning',
        specs: {
            processor: 'Intel Core i9-13900HX',
            ram: '32GB DDR5',
            storage: '1TB SSD',
            graphics: 'NVIDIA RTX 4080 12GB',
            display: '16" WQXGA 240Hz',
            battery: '99.9Wh',
            weight: '2.8kg'
        },
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
        images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500'],
        features: ['Coldfront 5.0', 'AI Chip', 'RGB Keyboard']
    },
    { 
        id: 8,
        name: 'Lenovo Yoga 9i',
        brand: 'Lenovo',
        category: 'Premium',
        price: 20999,
        originalPrice: 24999,
        stock: 18,
        rating: 4.7,
        reviews: 234,
        description: 'Convertible laptop with stunning OLED display',
        specs: {
            processor: 'Intel Core i7-1360P',
            ram: '16GB LPDDR5',
            storage: '1TB SSD',
            graphics: 'Intel Iris Xe',
            display: '14" 4K OLED Touch',
            battery: '75Wh, 10 hours',
            weight: '1.5kg'
        },
        image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500',
        images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500'],
        features: ['360° Hinge', 'Bowers & Wilkins Speakers', 'Garaged Pen']
    },
    { 
        id: 9,
        name: 'HP Spectre x360 16',
        brand: 'HP',
        category: 'Premium',
        price: 22999,
        originalPrice: 26999,
        stock: 14,
        rating: 4.6,
        reviews: 189,
        description: 'Premium convertible with IMAX Enhanced display',
        specs: {
            processor: 'Intel Core i7-13700H',
            ram: '16GB LPDDR5',
            storage: '1TB SSD',
            graphics: 'Intel Arc A370M',
            display: '16" 3K+ OLED',
            battery: '83Wh, 11 hours',
            weight: '2.1kg'
        },
        image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500',
        images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500'],
        features: ['IMAX Enhanced', 'HP QuickDrop', 'Privacy Screen']
    },
    { 
        id: 10,
        name: 'HP Victus 16',
        brand: 'HP',
        category: 'Gaming',
        price: 15999,
        originalPrice: 18999,
        stock: 22,
        rating: 4.5,
        reviews: 345,
        description: 'Affordable gaming laptop with great performance',
        specs: {
            processor: 'AMD Ryzen 7 7840HS',
            ram: '16GB DDR5',
            storage: '512GB SSD',
            graphics: 'NVIDIA RTX 3050 6GB',
            display: '16.1" FHD 144Hz',
            battery: '70Wh',
            weight: '2.3kg'
        },
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
        images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500'],
        features: ['OMEN Gaming Hub', 'Efficient Cooling', 'Fast Response Time']
    },
    { 
        id: 11,
        name: 'Acer Predator Helios 16',
        brand: 'Acer',
        category: 'Gaming',
        price: 25999,
        originalPrice: 29999,
        stock: 9,
        rating: 4.7,
        reviews: 167,
        description: 'Beastly gaming performance with advanced cooling',
        specs: {
            processor: 'Intel Core i9-13900HX',
            ram: '32GB DDR5',
            storage: '1TB SSD',
            graphics: 'NVIDIA RTX 4070 8GB',
            display: '16" WQXGA 240Hz',
            battery: '90Wh',
            weight: '2.8kg'
        },
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
        images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'],
        features: ['Liquid Metal Cooling', 'Per-key RGB', 'MagKey 3.0']
    },
    { 
        id: 12,
        name: 'Acer Swift Edge 16',
        brand: 'Acer',
        category: 'Ultrabook',
        price: 14999,
        originalPrice: 17999,
        stock: 25,
        rating: 4.5,
        reviews: 123,
        description: 'Ultra-light OLED laptop with long battery life',
        specs: {
            processor: 'AMD Ryzen 7 7840U',
            ram: '16GB LPDDR5',
            storage: '1TB SSD',
            graphics: 'AMD Radeon 780M',
            display: '16" 4K OLED',
            battery: '54Wh',
            weight: '1.17kg'
        },
        image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500',
        images: ['https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500'],
        features: ['Ultra-light 1.17kg', 'Wi-Fi 7 Ready', 'Fingerprint Reader']
    },
    { 
        id: 13,
        name: 'Microsoft Surface Laptop Studio 2',
        brand: 'Microsoft',
        category: 'Premium',
        price: 34999,
        originalPrice: 39999,
        stock: 7,
        rating: 4.8,
        reviews: 98,
        description: 'Versatile laptop with unique hinge design',
        specs: {
            processor: 'Intel Core i7-13800H',
            ram: '32GB LPDDR5',
            storage: '1TB SSD',
            graphics: 'NVIDIA RTX 4060 8GB',
            display: '14.4" 120Hz Dolby Vision',
            battery: 'Up to 19 hours',
            weight: '1.9kg'
        },
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'],
        features: ['Dynamic Woven Hinge', 'Studio Mode', 'Slim Pen 2']
    },
    { 
        id: 14,
        name: 'Razer Blade 16',
        brand: 'Razer',
        category: 'Gaming',
        price: 39999,
        originalPrice: 45999,
        stock: 5,
        rating: 4.9,
        reviews: 145,
        description: 'Ultimate gaming laptop with dual-mode mini-LED',
        specs: {
            processor: 'Intel Core i9-13950HX',
            ram: '32GB DDR5',
            storage: '2TB SSD',
            graphics: 'NVIDIA RTX 4090 16GB',
            display: '16" Dual-mode mini-LED 240Hz/120Hz',
            battery: '95Wh',
            weight: '2.45kg'
        },
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500',
        images: ['https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500'],
        features: ['THX Spatial Audio', 'Per-key RGB', 'CNC Aluminum']
    },
    { 
        id: 15,
        name: 'Razer Blade 14',
        brand: 'Razer',
        category: 'Gaming',
        price: 27999,
        originalPrice: 31999,
        stock: 12,
        rating: 4.7,
        reviews: 203,
        description: 'Portable powerhouse in a compact chassis',
        specs: {
            processor: 'AMD Ryzen 9 7940HS',
            ram: '16GB DDR5',
            storage: '1TB SSD',
            graphics: 'NVIDIA RTX 4070 8GB',
            display: '14" QHD+ 240Hz',
            battery: '68Wh',
            weight: '1.84kg'
        },
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
        images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'],
        features: ['Compact Size', 'Vapor Chamber Cooling', 'RGB Keyboard']
    }
];

let orders = [];
let nextOrderId = 1;
let nextUserId = 2;
let nextProductId = 16;

// ========== HELPER FUNCTIONS ==========
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }
    
    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
}

function isAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
}

// ========== AUTHENTICATION ROUTES ==========
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        const existingUser = users.find(u => u.username === username || u.email === email);
        if (existingUser) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
            id: nextUserId++,
            username,
            email,
            password: hashedPassword,
            role: 'user',
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        res.status(201).json({ 
            message: 'Registration successful', 
            userId: newUser.id
        });
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(u => u.username === username);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            SECRET_KEY,
            { expiresIn: '24h' }
        );
        
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// ========== PRODUCT ROUTES ==========
app.get('/api/products', (req, res) => {
    let { search, brand, category, minPrice, maxPrice } = req.query;
    let filtered = [...products];
    
    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.brand.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    if (brand && brand !== 'all') {
        filtered = filtered.filter(p => p.brand === brand);
    }
    
    if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }
    
    if (minPrice) {
        filtered = filtered.filter(p => p.price >= parseInt(minPrice));
    }
    
    if (maxPrice) {
        filtered = filtered.filter(p => p.price <= parseInt(maxPrice));
    }
    
    res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
});

app.get('/api/brands', (req, res) => {
    const brands = [...new Set(products.map(p => p.brand))];
    res.json(brands);
});

// ========== ORDER ROUTES ==========
app.post('/api/orders', authenticateToken, (req, res) => {
    try {
        const { items, total, paymentMethod, shippingAddress } = req.body;
        
        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Cart is empty' });
        }
        
        // Check stock
        for (const item of items) {
            const product = products.find(p => p.id === item.id);
            if (!product) {
                return res.status(400).json({ error: `Product not found` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ 
                    error: `Insufficient stock for ${product.name}. Available: ${product.stock}` 
                });
            }
        }
        
        // Reduce stock
        for (const item of items) {
            const product = products.find(p => p.id === item.id);
            product.stock -= item.quantity;
        }
        
        const order = {
            id: nextOrderId++,
            orderNumber: 'ORD' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase(),
            userId: req.user.id,
            items: items,
            total: total,
            paymentMethod: paymentMethod,
            shippingAddress: shippingAddress,
            status: 'Processing',
            orderDate: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            trackingNumber: 'TRK' + Math.random().toString(36).substr(2, 10).toUpperCase()
        };
        
        orders.push(order);
        res.status(201).json({ 
            message: 'Order placed successfully!',
            orderId: order.id,
            orderNumber: order.orderNumber,
            order: order
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to place order' });
    }
});

app.get('/api/orders', authenticateToken, (req, res) => {
    const userOrders = orders.filter(o => o.userId === req.user.id).sort((a, b) => 
        new Date(b.orderDate) - new Date(a.orderDate)
    );
    res.json(userOrders);
});

app.get('/api/orders/:id', authenticateToken, (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
    }
    res.json(order);
});

app.put('/api/orders/:id/status', authenticateToken, isAdmin, (req, res) => {
    const { status } = req.body;
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    order.status = status;
    res.json({ message: 'Order status updated', order });
});

// ========== ADMIN ROUTES ==========
app.get('/api/admin/stats', authenticateToken, isAdmin, (req, res) => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalUsers = users.length;
    const lowStockProducts = products.filter(p => p.stock < 10);
    const outOfStockProducts = products.filter(p => p.stock === 0);
    const brands = [...new Set(products.map(p => p.brand))];
    
    res.json({
        totalOrders,
        totalRevenue,
        totalUsers,
        totalProducts: products.length,
        lowStockProducts: lowStockProducts.length,
        outOfStockProducts: outOfStockProducts.length,
        totalBrands: brands.length,
        averageRating: (products.reduce((sum, p) => sum + p.rating, 0) / products.length).toFixed(1)
    });
});

app.get('/api/admin/orders', authenticateToken, isAdmin, (req, res) => {
    res.json(orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate)));
});

app.get('/api/admin/users', authenticateToken, isAdmin, (req, res) => {
    const safeUsers = users.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        orderCount: orders.filter(o => o.userId === u.id).length
    }));
    res.json(safeUsers);
});

app.get('/api/admin/products', authenticateToken, isAdmin, (req, res) => {
    res.json(products);
});

app.post('/api/admin/products', authenticateToken, isAdmin, (req, res) => {
    const { name, brand, category, price, stock, description, image } = req.body;
    const newProduct = {
        id: nextProductId++,
        name,
        brand,
        category,
        price: parseFloat(price),
        originalPrice: parseFloat(price) * 1.2,
        stock: parseInt(stock),
        rating: 0,
        reviews: 0,
        description,
        specs: {
            processor: 'Intel Core i7',
            ram: '16GB',
            storage: '512GB SSD',
            graphics: 'Integrated',
            display: '15.6" FHD',
            battery: 'Up to 8 hours',
            weight: '2.0kg'
        },
        image: image || 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500',
        images: [image],
        features: ['New Product']
    };
    products.push(newProduct);
    res.status(201).json(newProduct);
});

app.put('/api/admin/products/:id', authenticateToken, isAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    products[productIndex] = { ...products[productIndex], ...req.body };
    res.json(products[productIndex]);
});

app.delete('/api/admin/products/:id', authenticateToken, isAdmin, (req, res) => {
    const id = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
        return res.status(404).json({ error: 'Product not found' });
    }
    
    products.splice(productIndex, 1);
    res.json({ message: 'Product deleted successfully' });
});

app.post('/api/admin/upload-image', authenticateToken, isAdmin, upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image uploaded' });
        }
        const imageUrl = `/uploads/${req.file.filename}`;
        res.json({ imageUrl: imageUrl });
    } catch (error) {
        res.status(500).json({ error: 'Image upload failed' });
    }
});

// ========== SERVE HTML PAGES ==========
// Explicit route handlers for all HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/products.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'products.html'));
});

app.get('/product-detail.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'product-detail.html'));
});

app.get('/cart.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cart.html'));
});

app.get('/checkout.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'checkout.html'));
});

app.get('/orders.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'orders.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Catch-all for static files
app.use('/css', express.static(path.join(__dirname, 'public')));
app.use('/js', express.static(path.join(__dirname, 'public')));

// ========== START SERVER ==========
app.listen(PORT, async () => {
    console.log(`
    ╔══════════════════════════════════════════════════════════════╗
    ║                                                              ║
    ║     🚀 PREMIUM LAPTOP E-COMMERCE PLATFORM                   ║
    ║     Server running on http://localhost:${PORT}                ║
    ║                                                              ║
    ║     💱 Currency: Maloti (M)                                 ║
    ║     💻 15 Premium Laptops from 9 Brands                     ║
    ║                                                              ║
    ║     👑 Admin Login:                                         ║
    ║        Username: admin                                      ║
    ║        Password: admin123                                   ║
    ║                                                              ║
    ║     📍 Available Pages:                                     ║
    ║        http://localhost:${PORT}/                             ║
    ║        http://localhost:${PORT}/products.html                ║
    ║        http://localhost:${PORT}/login.html                   ║
    ║        http://localhost:${PORT}/register.html                ║
    ║        http://localhost:${PORT}/admin.html                   ║
    ║                                                              ║
    ╚══════════════════════════════════════════════════════════════╝
    `);
    
    // Create default admin with proper password hash
    const adminUser = users.find(u => u.username === 'admin');
    if (adminUser && adminUser.password === hashedAdminPassword) {
        adminUser.password = await bcrypt.hash('admin123', 10);
        console.log('✅ Admin account configured - Username: admin, Password: admin123');
    }
});