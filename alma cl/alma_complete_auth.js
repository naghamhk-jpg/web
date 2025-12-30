// ===============================================
// ALMA FASHION - COMPLETE AUTHENTICATION SYSTEM
// Handles login, signup, session persistence
// ===============================================

const API_BASE_URL = 'https://localhost:5001/api';

// ===============================================
// SESSION MANAGEMENT (In-Memory Storage)
// ===============================================

let currentUser = null;
let sessionActive = false;

// Save user session in memory
function saveUserSession(userData) {
    currentUser = {
        userId: userData.userId,
        name: userData.name,
        email: userData.email,
        isAdmin: userData.isAdmin
    };
    sessionActive = true;
    
    console.log('Session saved:', currentUser);
}

// Get current user session
function getUserSession() {
    return currentUser;
}

// Clear user session
function clearUserSession() {
    currentUser = null;
    sessionActive = false;
    console.log('Session cleared');
}

// Check if user is logged in
function isLoggedIn() {
    return sessionActive && currentUser !== null;
}

// ===============================================
// UTILITY FUNCTIONS
// ===============================================

function showLoading(show = true) {
    let spinner = document.getElementById('loadingSpinner');
    
    if (!spinner && show) {
        spinner = document.createElement('div');
        spinner.id = 'loadingSpinner';
        spinner.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(236, 72, 153, 0.9);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            z-index: 10000;
            font-weight: 600;
        `;
        spinner.textContent = 'Loading...';
        document.body.appendChild(spinner);
    }
    
    if (spinner) {
        spinner.style.display = show ? 'block' : 'none';
    }
}

function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
        max-width: 300px;
        font-size: 14px;
    `;
    alertDiv.textContent = message;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// ===============================================
// AUTHENTICATION FUNCTIONS
// ===============================================

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;
    
    if (!email || !password) {
        showAlert('Please enter email and password', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }
    
    if (!validatePassword(password)) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save session
            saveUserSession(data);
            
            showAlert('Login successful! Redirecting...');
            
            // Redirect based on role
            setTimeout(() => {
                if (data.isAdmin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'user.html';
                }
            }, 1000);
        } else {
            showAlert(data.message || 'Invalid email or password', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Cannot connect to server. Please ensure backend is running at ' + API_BASE_URL, 'error');
    } finally {
        showLoading(false);
    }
}

async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName')?.value.trim();
    const email = document.getElementById('signupEmail')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const confirmPassword = document.getElementById('signupConfirm')?.value;
    
    if (!name || !email || !password || !confirmPassword) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    if (name.length < 2) {
        showAlert('Name must be at least 2 characters', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }
    
    if (!validatePassword(password)) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Save session
            saveUserSession(data);
            
            showAlert('Registration successful! Redirecting...');
            
            setTimeout(() => {
                window.location.href = 'user.html';
            }, 1000);
        } else {
            showAlert(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showAlert('Cannot connect to server. Please ensure backend is running.', 'error');
    } finally {
        showLoading(false);
    }
}

async function logout() {
    showLoading(true);
    
    try {
        await fetch(`${API_BASE_URL}/Auth/Logout`, {
            method: 'POST',
            credentials: 'include'
        });
        
        clearUserSession();
        showAlert('Logged out successfully!');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    } catch (error) {
        console.error('Logout error:', error);
        clearUserSession();
        window.location.href = 'index.html';
    } finally {
        showLoading(false);
    }
}

async function checkAuthentication() {
    // First check in-memory session
    if (isLoggedIn()) {
        return currentUser;
    }
    
    // If no in-memory session, check with server
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/CurrentUser`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const user = await response.json();
            saveUserSession(user);
            return user;
        } else {
            clearUserSession();
            window.location.href = 'login.html';
            return null;
        }
    } catch (error) {
        console.error('Auth check error:', error);
        clearUserSession();
        showAlert('Cannot connect to server', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return null;
    }
}

// ===============================================
// FORM TOGGLE FUNCTIONS
// ===============================================

function showSignupForm() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (loginForm && signupForm) {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
    }
}

function showLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (loginForm && signupForm) {
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

function fillAdmin() {
    const emailField = document.getElementById('loginEmail');
    const passwordField = document.getElementById('loginPassword');
    
    if (emailField && passwordField) {
        emailField.value = 'admin@alma.com';
        passwordField.value = 'admin123';
        showAlert('Admin credentials filled. Click Sign In.', 'success');
    }
}

function fillUser() {
    const emailField = document.getElementById('loginEmail');
    const passwordField = document.getElementById('loginPassword');
    
    if (emailField && passwordField) {
        emailField.value = 'user@example.com';
        passwordField.value = 'user123';
        showAlert('User credentials filled. Click Sign In.', 'success');
    }
}

// ===============================================
// PRODUCT FUNCTIONS
// ===============================================

async function loadProducts(season = null) {
    showLoading(true);
    
    try {
        const url = season 
            ? `${API_BASE_URL}/Products/Season/${season}`
            : `${API_BASE_URL}/Products`;
        
        const response = await fetch(url, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const products = await response.json();
            return products;
        } else {
            showAlert('Failed to load products', 'error');
            return [];
        }
    } catch (error) {
        console.error('Error loading products:', error);
        showAlert('Failed to load products. Backend may be offline.', 'error');
        return [];
    } finally {
        showLoading(false);
    }
}

function displayProducts(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;color:#666;">No products available</p>';
        return;
    }
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image ${product.season.toLowerCase()}-bg">
                <img src="${product.imageUrl}" alt="${product.name}" class="product-img" onerror="this.style.display='none'">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <p class="product-price">${formatCurrency(product.price)}</p>
                <p class="stock-info ${product.stockQuantity < 10 ? 'low-stock' : ''}">
                    ${product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
                </p>
                <button class="btn-primary btn-full" 
                        onclick="addToCart(${product.productId})" 
                        ${product.stockQuantity === 0 ? 'disabled' : ''}>
                    ${product.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button class="btn-secondary btn-full" 
                        onclick="addToWishlist(${product.productId})"
                        style="margin-top: 0.5rem;">
                    Add to Wishlist
                </button>
            </div>
        `;
        container.appendChild(productCard);
    });
}

// ===============================================
// CART FUNCTIONS
// ===============================================

let cart = [];

function addToCart(productId, quantity = 1) {
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ productId, quantity });
    }
    
    updateCartDisplay();
    showAlert('Product added to cart!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.productId !== productId);
    updateCartDisplay();
    showAlert('Product removed from cart');
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

async function submitOrder() {
    if (cart.length === 0) {
        showAlert('Your cart is empty', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const orderDto = {
            items: cart.map(item => ({
                productId: item.productId,
                quantity: item.quantity
            }))
        };
        
        const response = await fetch(`${API_BASE_URL}/Orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(orderDto)
        });
        
        if (response.ok) {
            showAlert('Order placed successfully!');
            cart = [];
            updateCartDisplay();
            loadUserOrders();
        } else {
            const data = await response.json();
            showAlert(data.message || 'Order failed', 'error');
        }
    } catch (error) {
        console.error('Order error:', error);
        showAlert('Failed to place order', 'error');
    } finally {
        showLoading(false);
    }
}

// ===============================================
// WISHLIST FUNCTIONS
// ===============================================

async function addToWishlist(productId) {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Wishlist/${productId}`, {
            method: 'POST',
            credentials: 'include'
        });
        
        if (response.ok) {
            showAlert('Added to wishlist!');
        } else if (response.status === 401) {
            showAlert('Please login to add items to wishlist', 'error');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            const data = await response.json();
            showAlert(data.message || 'Failed to add to wishlist', 'error');
        }
    } catch (error) {
        console.error('Wishlist error:', error);
        showAlert('Failed to add to wishlist', 'error');
    } finally {
        showLoading(false);
    }
}

async function removeFromWishlist(productId) {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Wishlist/${productId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            showAlert('Removed from wishlist');
            loadWishlist();
        }
    } catch (error) {
        console.error('Wishlist error:', error);
        showAlert('Failed to remove from wishlist', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadWishlist() {
    try {
        const response = await fetch(`${API_BASE_URL}/Wishlist`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const products = await response.json();
            displayWishlist(products);
        }
    } catch (error) {
        console.error('Error loading wishlist:', error);
    }
}

function displayWishlist(products) {
    const container = document.getElementById('wishlistContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (products.length === 0) {
        container.innerHTML = '<p>Your wishlist is empty</p>';
        return;
    }
    
    products.forEach(product => {
        const item = document.createElement('div');
        item.className = 'wishlist-item';
        item.innerHTML = `
            <img src="${product.imageUrl}" alt="${product.name}" style="width:80px;height:80px;object-fit:cover;border-radius:8px;">
            <div style="flex:1;">
                <h4>${product.name}</h4>
                <p>${formatCurrency(product.price)}</p>
            </div>
            <button class="btn-secondary" onclick="removeFromWishlist(${product.productId})">Remove</button>
        `;
        container.appendChild(item);
    });
}

// ===============================================
// ORDER FUNCTIONS
// ===============================================

async function loadUserOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/Orders`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const orders = await response.json();
            displayOrders(orders);
            
            // Update order count
            const orderCountElement = document.getElementById('orderCount');
            if (orderCountElement) {
                orderCountElement.textContent = orders.length;
            }
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

function displayOrders(orders) {
    const container = document.getElementById('ordersContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (orders.length === 0) {
        container.innerHTML = '<p>You have no orders yet</p>';
        return;
    }
    
    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        orderCard.innerHTML = `
            <div class="order-header">
                <h4>Order #${order.orderId}</h4>
                <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <p><strong>Total:</strong> ${formatCurrency(order.totalAmount)}</p>
            <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleDateString()}</p>
            <div class="order-items">
                ${order.items.map(item => `
                    <div style="padding:0.5rem 0;border-top:1px solid #f0f0f0;">
                        ${item.productName} <span style="color:#666;">x${item.quantity}</span> - ${formatCurrency(item.price * item.quantity)}
                    </div>
                `).join('')}
            </div>
        `;
        container.appendChild(orderCard);
    });
}

// ===============================================
// ADMIN FUNCTIONS
// ===============================================

async function loadAllOrders() {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Orders/Admin`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const orders = await response.json();
            displayAdminOrders(orders);
        } else if (response.status === 403) {
            showAlert('Admin access required', 'error');
            setTimeout(() => {
                window.location.href = 'user.html';
            }, 2000);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showAlert('Failed to load orders', 'error');
    } finally {
        showLoading(false);
    }
}

function displayAdminOrders(orders) {
    const container = document.getElementById('adminOrdersContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Create header
    const headerRow = document.createElement('div');
    headerRow.className = 'order-row order-header';
    headerRow.innerHTML = `
        <div>Order ID</div>
        <div>Customer</div>
        <div>Total</div>
        <div>Status</div>
        <div>Date</div>
    `;
    container.appendChild(headerRow);
    
    if (orders.length === 0) {
        const emptyRow = document.createElement('div');
        emptyRow.style.cssText = 'padding:2rem;text-align:center;color:#666;';
        emptyRow.textContent = 'No orders yet';
        container.appendChild(emptyRow);
        return;
    }
    
    orders.forEach(order => {
        const row = document.createElement('div');
        row.className = 'order-row';
        row.innerHTML = `
            <div>${order.orderId}</div>
            <div>${order.customerEmail}</div>
            <div>${formatCurrency(order.totalAmount)}</div>
            <div>
                <select onchange="updateOrderStatus(${order.orderId}, this.value)" style="padding:0.5rem;border-radius:5px;border:1px solid #ddd;">
                    <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                    <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </div>
            <div>${new Date(order.orderDate).toLocaleDateString()}</div>
        `;
        container.appendChild(row);
    });
}

async function updateOrderStatus(orderId, newStatus) {
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE_URL}/Orders/${orderId}/Status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(newStatus)
        });
        
        if (response.ok) {
            showAlert('Order status updated!');
        } else {
            showAlert('Failed to update order status', 'error');
        }
    } catch (error) {
        console.error('Error updating order:', error);
        showAlert('Failed to update order status', 'error');
    } finally {
        showLoading(false);
    }
}

// ===============================================
// PAGE INITIALIZATION
// ===============================================

document.addEventListener('DOMContentLoaded', async function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    console.log('🎯 Page loaded:', currentPage);
    console.log('🔗 API URL:', API_BASE_URL);
    
    // Handle login page
    if (currentPage === 'login.html') {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('signup') === 'true') {
            showSignupForm();
        }
        
        // Check if already logged in
        if (isLoggedIn()) {
            const user = getUserSession();
            showAlert('Already logged in. Redirecting...');
            setTimeout(() => {
                if (user.isAdmin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'user.html';
                }
            }, 1000);
        }
    }
    
    // Protected pages
    if (currentPage === 'user.html' || currentPage === 'admin.html') {
        const user = await checkAuthentication();
        
        if (user) {
            console.log('✅ User authenticated:', user);
            
            // Display user name
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = user.name;
            }
            
            // Load page-specific data
            if (currentPage === 'user.html') {
                await loadUserOrders();
                await loadWishlist();
                
                // Update wishlist count
                const response = await fetch(`${API_BASE_URL}/Wishlist`, { credentials: 'include' });
                if (response.ok) {
                    const wishlist = await response.json();
                    const wishlistCountElement = document.getElementById('wishlistCount');
                    if (wishlistCountElement) {
                        wishlistCountElement.textContent = wishlist.length;
                    }
                }
            } else if (currentPage === 'admin.html') {
                if (user.isAdmin) {
                    await loadAllOrders();
                } else {
                    showAlert('Admin access required', 'error');
                    setTimeout(() => {
                        window.location.href = 'user.html';
                    }, 2000);
                }
            }
        }
    }
    
    // Load products for season pages
    if (currentPage === 'fall.html' || currentPage === 'winter.html' || currentPage === 'summer.html') {
        const season = currentPage.replace('.html', '');
        const seasonCapitalized = season.charAt(0).toUpperCase() + season.slice(1);
        
        console.log('📦 Loading products for season:', seasonCapitalized);
        const products = await loadProducts(seasonCapitalized);
        displayProducts(products, 'productsGrid');
    }
    
    // Initialize cart display
    updateCartDisplay();
    
    console.log('✅ Page initialization complete');
});

// Add styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .low-stock { color: #ef4444; font-weight: 600; }
    .stock-info { font-size: 0.9rem; margin: 0.5rem 0; }
    .order-card { 
        background: white; 
        padding: 1.5rem; 
        margin-bottom: 1rem; 
        border-radius: 10px; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
    }
    .order-header { 
        display: flex; 
        justify-content: space-between; 
        align-items: center; 
        margin-bottom: 1rem;
        padding-bottom: 0.5rem;
        border-bottom: 2px solid #f0f0f0;
    }
    .wishlist-item { 
        display: flex; 
        align-items: center; 
        gap: 1rem; 
        padding: 1rem; 
        background: white; 
        border-radius: 10px; 
        margin-bottom: 1rem; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .order-items {
        margin-top: 1rem;
    }
`;
document.head.appendChild(style);

// Log loaded status
console.log('✅ ALMA Authentication System Loaded');
console.log('📡 API URL:', API_BASE_URL);