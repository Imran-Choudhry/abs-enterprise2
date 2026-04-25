// data.js - Central data management with localStorage

const STORAGE_KEYS = {
    STOCK: 'abs_stock',
    ORDERS: 'abs_orders',
    CLIENTS: 'abs_clients',
    REVIEWS: 'abs_reviews',
    INQUIRIES: 'abs_inquiries'
};

// Initialize default data
function initializeData() {
    if (!localStorage.getItem(STORAGE_KEYS.STOCK)) {
        const defaultStock = [
            { id: 1, category: 'Raw Iron Stone', size: '50-300mm', grade: 'Standard', quantity: 5000, unit: 'tons', price: 8500, status: 'high' },
            { id: 2, category: 'Crushed Iron Stone', size: '20-40mm', grade: 'Premium', quantity: 3200, unit: 'tons', price: 9500, status: 'high' },
            { id: 3, category: 'Crushed Iron Stone', size: '10-20mm', grade: 'Premium', quantity: 1800, unit: 'tons', price: 9800, status: 'medium' },
            { id: 4, category: 'Selected Grade Iron Ore', size: '0-10mm', grade: 'High Fe 52%+', quantity: 900, unit: 'tons', price: 12000, status: 'low' },
            { id: 5, category: 'Industrial Mineral Blend', size: 'Custom', grade: 'Industrial', quantity: 2500, unit: 'tons', price: 11000, status: 'high' }
        ];
        localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(defaultStock));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify([]));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
        const defaultReviews = [
            { id: 1, name: 'Karachi Steel Mills', rating: 5, comment: 'Excellent quality iron ore, consistent supply', date: '2025-03-15' },
            { id: 2, name: 'Cement Corporation Pakistan', rating: 4.5, comment: 'Reliable delivery and good pricing', date: '2025-03-10' }
        ];
        localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(defaultReviews));
    }
}

// Stock Management
const StockManager = {
    getAll: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.STOCK) || '[]'),
    
    getByCategory: (category) => {
        const stock = StockManager.getAll();
        return stock.filter(item => item.category === category);
    },
    
    update: (id, updates) => {
        const stock = StockManager.getAll();
        const index = stock.findIndex(i => i.id === id);
        if (index !== -1) {
            stock[index] = { ...stock[index], ...updates };
            localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stock));
            return true;
        }
        return false;
    },
    
    deductStock: (productId, quantity) => {
        const stock = StockManager.getAll();
        const item = stock.find(i => i.id === productId);
        if (item && item.quantity >= quantity) {
            item.quantity -= quantity;
            item.status = item.quantity > 1000 ? 'high' : item.quantity > 500 ? 'medium' : item.quantity > 0 ? 'low' : 'out';
            localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stock));
            return true;
        }
        return false;
    }
};

// Order Management with Auto-generated Numbers
const OrderManager = {
    getAll: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]'),
    
    generateOrderNumber: () => {
        const orders = OrderManager.getAll();
        const year = new Date().getFullYear();
        const count = orders.length + 1;
        return `ABS-${year}-${String(count).padStart(5, '0')}`;
    },
    
    create: (orderData) => {
        const orders = OrderManager.getAll();
        const newOrder = {
            id: Date.now(),
            orderNumber: OrderManager.generateOrderNumber(),
            ...orderData,
            status: 'pending',
            createdAt: new Date().toISOString(),
            tracking: [
                { date: new Date().toISOString(), status: 'Order Placed', description: 'Order received and verified' }
            ]
        };
        orders.push(newOrder);
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
        
        // Deduct stock
        StockManager.deductStock(orderData.productId, orderData.quantity);
        
        return newOrder;
    },
    
    updateStatus: (orderId, newStatus, description) => {
        const orders = OrderManager.getAll();
        const order = orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            order.tracking.push({
                date: new Date().toISOString(),
                status: newStatus,
                description: description
            });
            localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
            return true;
        }
        return false;
    },
    
    getByOrderNumber: (orderNumber) => {
        const orders = OrderManager.getAll();
        return orders.find(o => o.orderNumber === orderNumber);
    }
};

// Client Management
const ClientManager = {
    getAll: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CLIENTS) || '[]'),
    
    add: (clientData) => {
        const clients = ClientManager.getAll();
        const newClient = {
            id: Date.now(),
            ...clientData,
            registeredAt: new Date().toISOString(),
            totalOrders: 0,
            totalSpent: 0
        };
        clients.push(newClient);
        localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
        return newClient;
    },
    
    updateOrderStats: (clientEmail, orderAmount) => {
        const clients = ClientManager.getAll();
        const client = clients.find(c => c.email === clientEmail);
        if (client) {
            client.totalOrders++;
            client.totalSpent += orderAmount;
            localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
        }
    }
};

// Reviews
const ReviewManager = {
    getAll: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]'),
    
    add: (review) => {
        const reviews = ReviewManager.getAll();
        const newReview = {
            id: Date.now(),
            ...review,
            date: new Date().toISOString().split('T')[0]
        };
        reviews.push(newReview);
        localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
        return newReview;
    },
    
    getAverageRating: () => {
        const reviews = ReviewManager.getAll();
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
        return (sum / reviews.length).toFixed(1);
    }
};

// Price Calculator
const PriceCalculator = {
    calculate: (productId, quantity, deliveryDistance) => {
        const stock = StockManager.getAll();
        const product = stock.find(s => s.id === productId);
        if (!product) return null;
        
        let basePrice = product.price * quantity;
        let deliveryCharge = deliveryDistance <= 100 ? 5000 : deliveryDistance <= 500 ? 15000 : 30000;
        let total = basePrice + deliveryCharge;
        
        // Bulk discount
        if (quantity >= 100) total *= 0.95;
        if (quantity >= 500) total *= 0.92;
        if (quantity >= 1000) total *= 0.90;
        
        return {
            productName: product.category,
            quantity: quantity,
            unitPrice: product.price,
            subtotal: basePrice,
            deliveryCharge: deliveryCharge,
            discount: basePrice - (quantity >= 100 ? basePrice * 0.95 : basePrice),
            total: Math.round(total),
            currency: 'PKR'
        };
    }
};

// Initialize on load
initializeData();