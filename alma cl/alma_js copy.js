// ===============================================
// ALMA FASHION - FRONTEND JAVASCRIPT (FIXED)
// All login and authentication issues resolved
// ===============================================

const API_BASE_URL = 'https://localhost:5001/api'; // Update with your API URL

// ===============================================
// UTILITY FUNCTIONS
// ===============================================

// Show/Hide loading spinner
function showLoading(show = true) {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.style.display = show ? 'block' : 'none';
    }
}

// Show alert messages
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
    `;
    alertDiv.textContent = message;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

// Validate email format using regex
function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validate password strength
function validatePassword(password) {
    return password.length >= 6;
}

// Format currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// ===============================================
// AUTHENTICATION FUNCTIONS (FIXED)
// ===============================================

// Handle Login Form Submission
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    // Client-side validation
    if (!validateEmail(email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }
    
    if (!validatePassword(password)) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include', // Important for session cookies
            body: JSON.stringify({ email, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            showAlert('Login successful!');
            
            // Redirect based on user role
            setTimeout(() => {
                if (data.isAdmin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'user.html';
                }
            }, 1000);
        } else {
            const data = await response.json();
            showAlert(data.message || 'Login failed. Please check your credentials.', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Cannot connect to server. Please ensure backend is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle Signup Form Submission
async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirm').value;
    
    // Client-side validation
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
    
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ name, email, password })
        });
        
        if (response.ok) {
            showAlert('Registration successful!');
            setTimeout(() => {
                window.location.href = 'user.html';
            }, 1000);
        } else {
            const data = await response.json();
            showAlert(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showAlert('Cannot connect to server. Please ensure backend is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Handle Logout
async function logout() {
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Logout`, {
            method: 'POST',
            credentials: 'include'
        });
        
        if (response.ok) {
            showAlert('Logged out successfully!');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    } catch (error) {
        console.error('Logout error:', error);
        // Still redirect even if logout fails
        window.location.href = 'index.html';
    } finally {
        showLoading(false);
    }
}

// Check if user is authenticated (for protected pages)
async function checkAuthentication() {
    try {
        const response = await fetch(`${API_BASE_URL}/Auth/CurrentUser`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const user = await response.json();
            return user;
        } else {
            // Not authenticated, redirect to login
            window.location.href = 'login.html';
            return null;
        }
    } catch (error) {
        console.error('Auth check error:', error);
        showAlert('Cannot connect to server', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return null;
    }
}

// ===============================================
// PRODUCT FUNCTIONS
// ===============================================

// Load all products
async function loadProducts(season = null) {
    showLoading();
    
    try {
        const url = season 
            ? `${API_BASE_URL}/Products/Season/${season}`
            : `${API_BASE_URL}/Products`;
        
        const response = await fetch(url);
        
        if (response.ok) {
            const products = await response.json();
            return products;
        } else {
            showAlert('Failed to load products', 'error');
            return [];
        }
    } catch (error) {
        console.error('Error loading products:', error);
        showAlert('Failed to load products. Please check backend connection.', 'error');
        return [];
    } finally {
        showLoading(false);
    }
}

// Display products in grid
function displayProducts(products, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;">No products available</p>';
        return;
    }
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image ${product.season.toLowerCase()}-bg">
                <img src="${product.imageUrl}" alt="${product.name}" class="product-img">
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

// In-memory cart (since localStorage is not available)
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

// Submit order
async function submitOrder() {
    if (cart.length === 0) {
        showAlert('Your cart is empty', 'error');
        return;
    }
    
    showLoading();
    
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
            cart = []; // Clear cart
            updateCartDisplay();
            loadUserOrders(); // Refresh orders list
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
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Wishlist/${productId}`, {
            method: 'POST',
            credentials: 'include'
        });
        
        if (response.ok) {
            showAlert('Added to wishlist!');
        } else if (response.status === 401) {
            showAlert('Please login to add items to wishlist', 'error');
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
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Wishlist/${productId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            showAlert('Removed from wishlist');
            loadWishlist(); // Refresh wishlist
        }
    } catch (error) {
        console.error('Wishlist error:', error);
        showAlert('Failed to remove from wishlist', 'error');
    } finally {
        showLoading(false);
    }
}

async function loadWishlist() {
    showLoading();
    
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
    } finally {
        showLoading(false);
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
            <div>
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
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Orders`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const orders = await response.json();
            displayOrders(orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    } finally {
        showLoading(false);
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
            <p>Total: ${formatCurrency(order.totalAmount)}</p>
            <p>Date: ${new Date(order.orderDate).toLocaleDateString()}</p>
            <div class="order-items">
                ${order.items.map(item => `
                    <div>${item.productName} x${item.quantity} - ${formatCurrency(item.price)}</div>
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
    showLoading();
    
    try {
        const response = await fetch(`${API_BASE_URL}/Orders/Admin`, {
            credentials: 'include'
        });
        
        if (response.ok) {
            const orders = await response.json();
            displayAdminOrders(orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    } finally {
        showLoading(false);
    }
}

function displayAdminOrders(orders) {
    const container = document.getElementById('adminOrdersContainer');
    if (!container) return;
    
    // Clear existing content except header
    const header = container.querySelector('.order-header');
    container.innerHTML = '';
    if (header) {
        container.appendChild(header);
    } else {
        // Create header if it doesn't exist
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
    }
    
    if (orders.length === 0) {
        const emptyRow = document.createElement('div');
        emptyRow.style.padding = '2rem';
        emptyRow.style.textAlign = 'center';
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
                <select onchange="updateOrderStatus(${order.orderId}, this.value)">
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
    showLoading();
    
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
// FORM TOGGLE FUNCTIONS (FIXED)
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
    }
}

function fillUser() {
    const emailField = document.getElementById('loginEmail');
    const passwordField = document.getElementById('loginPassword');
    
    if (emailField && passwordField) {
        emailField.value = 'user@example.com';
        passwordField.value = 'user123';
    }
}

// ===============================================
// PAGE INITIALIZATION (FIXED)
// ===============================================

document.addEventListener('DOMContentLoaded', async function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    console.log('Current page:', currentPage); // Debug log
    
    // Check if signup parameter is present on login page
    if (currentPage === 'login.html') {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('signup') === 'true') {
            showSignupForm();
        }
    }
    
    // Protected pages - require authentication
    if (currentPage === 'user.html' || currentPage === 'admin.html') {
        const user = await checkAuthentication();
        
        if (user) {
            // Display user name
            const userNameElement = document.getElementById('userName');
            if (userNameElement) {
                userNameElement.textContent = user.name;
            }
            
            // Load page-specific data
            if (currentPage === 'user.html') {
                loadUserOrders();
                loadWishlist();
            } else if (currentPage === 'admin.html') {
                if (user.isAdmin) {
                    loadAllOrders();
                } else {
                    showAlert('Admin access required', 'error');
                    setTimeout(() => {
                        window.location.href = 'user.html';
                    }, 2000);
                }
            }
        }
    }
    
    // Load products for season-specific pages
    if (currentPage === 'fall.html' || currentPage === 'winter.html' || currentPage === 'summer.html') {
        const season = currentPage.replace('.html', '');
        const seasonCapitalized = season.charAt(0).toUpperCase() + season.slice(1);
        
        const products = await loadProducts(seasonCapitalized);
        displayProducts(products, 'productsGrid');
    }
    
    // Initialize cart display
    updateCartDisplay();
});

// Add CSS for animations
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
        padding: 1rem; 
        margin-bottom: 1rem; 
        border-radius: 10px; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.1); 
    }
    .order-header { 
        display: flex; 
        justify-content: space-between; 
        align-items: center; 
        margin-bottom: 0.5rem; 
    }
    .wishlist-item { 
        display: flex; 
        align-items: center; 
        gap: 1rem; 
        padding: 1rem; 
        background: white; 
        border-radius: 10px; 
        margin-bottom: 1rem; 
    }
`;
document.head.appendChild(style);