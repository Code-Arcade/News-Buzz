// login.js - Admin login functionality

// DOM Elements
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');

// Handle form submission
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    login();
});

// Login function
function login() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    // Check credentials (in a real app, this would be done server-side)
    if (username === 'admin' && password === 'admin123') {
        // Set login status in localStorage
        localStorage.setItem('adminLoggedIn', 'true');
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        // Show error message
        errorMessage.textContent = 'Invalid username or password';
        // Clear password field
        passwordInput.value = '';
    }
}