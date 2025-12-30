// Sample product data
const products = {
    fall: [
        { name: 'Cozy Knit Sweater', price: '$89', image: 'fall1' },
        { name: 'Autumn Midi Dress', price: '$125', image: 'fall2' },
        { name: 'Plaid Blazer', price: '$159', image: 'fall3' },
        { name: 'Velvet Pants', price: '$95', image: 'fall4' },
        { name: 'Cashmere Cardigan', price: '$189', image: 'fall5' },
        { name: 'Wool Coat', price: '$245', image: 'fall6' }
    ],
    winter: [
        { name: 'Puffer Jacket', price: '$199', image: 'winter1' },
        { name: 'Turtleneck Set', price: '$115', image: 'winter2' },
        { name: 'Faux Fur Coat', price: '$289', image: 'winter3' },
        { name: 'Thermal Leggings', price: '$65', image: 'winter4' },
        { name: 'Wool Scarf Set', price: '$45', image: 'winter5' },
        { name: 'Winter Boots Style', price: '$155', image: 'winter6' }
    ],
    summer: [
        { name: 'Linen Dress', price: '$95', image: 'summer1' },
        { name: 'Flowy Maxi Skirt', price: '$78', image: 'summer2' },
        { name: 'Cotton Crop Top', price: '$45', image: 'summer3' },
        { name: 'Beach Cover Up', price: '$55', image: 'summer4' },
        { name: 'Sun Hat Collection', price: '$35', image: 'summer5' },
        { name: 'Breezy Jumpsuit', price: '$125', image: 'summer6' }
    ]
};

// User state
let currentUser = null;
let isAdmin = false;

// Show/Hide Modals
function showLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function showSignup() {
    document.getElementById('signupModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function switchToSignup() {
    closeModal('loginModal');
    showSignup();
}

function switchToLogin() {
    closeModal('signupModal');
    showLogin();
}

// Handle Login
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simple authentication check (in real app, this would be server-side)
    if (email === 'admin@alma.com' && password === 'admin123') {
        isAdmin = true;
        currentUser = { email, name: 'Admin' };
        showAdminDashboard();
    } else {
        isAdmin = false;
        currentUser = { email, name: email.split('@')[0] };
        showUserDashboard();
    }
    
    closeModal('loginModal');
}

// Handle Signup
function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    
    currentUser = { email, name };
    isAdmin = false;
    
    showUserDashboard();
    closeModal('signupModal');
}

// Show Dashboards
function showAdminDashboard() {
    hideAllSections();
    document.getElementById('adminDashboard').classList.remove('hidden');
}

function showUserDashboard() {
    hideAllSections();
    const dashboard = document.getElementById('userDashboard');
    dashboard.classList.remove('hidden');
    document.getElementById('userName').textContent = currentUser.name;
}

// Logout
function logout() {
    currentUser = null;
    isAdmin = false;
    hideAllSections();
    document.getElementById('home').style.display = 'block';
    document.getElementById('collections').style.display = 'block';
}

// Hide all sections
function hideAllSections() {
    document.getElementById('home').style.display = 'none';
    document.getElementById('collections').style.display = 'none';
    document.getElementById('adminDashboard').classList.add('hidden');
    document.getElementById('userDashboard').classList.add('hidden');
    document.getElementById('collectionView').classList.add('hidden');
}

// Show Collection
function showCollection(season) {
    hideAllSections();
    const collectionView = document.getElementById('collectionView');
    collectionView.classList.remove('hidden');
    
    // Set title
    const title = season.charAt(0).toUpperCase() + season.slice(1) + ' Collection';
    document.getElementById('collectionTitle').textContent = title;
    
    // Generate products grid
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    
    products[season].forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image" style="background: linear-gradient(135deg, #fce7f3, #f9a8d4);"></div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-price">${product.price}</p>
                <button class="btn-primary" style="margin-top: 1rem; width: 100%;">Add to Cart</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Close Collection View
function closeCollection() {
    hideAllSections();
    document.getElementById('home').style.display = 'block';
    document.getElementById('collections').style.display = 'block';
}

// Scroll to Collections
function scrollToCollections() {
    document.getElementById('collections').scrollIntoView({ behavior: 'smooth' });
}

// Admin Functions
function showAddProduct() {
    alert('Add Product functionality - Coming soon!');
}

function showManageUsers() {
    alert('Manage Users functionality - Coming soon!');
}

// Close modals when clicking outside
window.onclick = function(event) {
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    
    if (event.target === loginModal) {
        closeModal('loginModal');
    }
    if (event.target === signupModal) {
        closeModal('signupModal');
    }
}

// Navigation active state
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        this.classList.add('active');
        
        const target = this.getAttribute('href').substring(1);
        if (target === 'home') {
            hideAllSections();
            document.getElementById('home').style.display = 'block';
            document.getElementById('collections').style.display = 'block';
        }
    });
});