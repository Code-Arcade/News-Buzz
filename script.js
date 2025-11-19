// script.js - Main functionality for the news portal

// Check if we're on the article detail page
const urlParams = new URLSearchParams(window.location.search);
const articleId = urlParams.get('id');

// DOM Elements
const articlesContainer = document.getElementById('articlesContainer');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

// Load articles when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (articleId) {
        // We're on the article detail page
        loadArticleDetail(articleId);
        // Load comments for this article
        loadComments(articleId);
        // Initialize auth functionality
        initAuth();
    } else {
        // We're on the main page
        loadArticles();
    }
});

// Load all articles for the main page
function loadArticles() {
    const articles = getArticles();
    displayArticles(articles);
    
    // Add event listeners for search and filter
    searchInput.addEventListener('input', filterArticles);
    categoryFilter.addEventListener('change', filterArticles);
}

// Get articles from localStorage
function getArticles() {
    const articlesJSON = localStorage.getItem('articles');
    return articlesJSON ? JSON.parse(articlesJSON) : [];
}

// Display articles in the container
function displayArticles(articles) {
    if (articles.length === 0) {
        articlesContainer.innerHTML = '<p>No articles found. Be the first to publish one!</p>';
        return;
    }
    
    articlesContainer.innerHTML = articles.map(article => `
        <div class="article-card">
            <img src="${article.imageUrl}" alt="${article.title}" class="article-image" onerror="this.src='https://placehold.co/600x400?text=No+Image+Available'">
            <div class="article-content">
                <span class="article-category">${article.category}</span>
                <h3 class="article-title">${article.title}</h3>
                <p class="article-description">${article.description.substring(0, 100)}...</p>
                <a href="article.html?id=${article.id}" class="read-more">Read More</a>
            </div>
        </div>
    `).join('');
}

// Filter articles based on search and category
function filterArticles() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categoryFilter.value;
    
    const articles = getArticles().filter(article => {
        const matchesSearch = article.title.toLowerCase().includes(searchTerm) || 
                             article.description.toLowerCase().includes(searchTerm);
        const matchesCategory = category === '' || article.category === category;
        return matchesSearch && matchesCategory;
    });
    
    displayArticles(articles);
}

// Load a specific article for the detail page
function loadArticleDetail(id) {
    const articles = getArticles();
    const article = articles.find(a => a.id == id);
    
    if (!article) {
        document.querySelector('main').innerHTML = `
            <div class="container">
                <p>Article not found.</p>
                <a href="index.html" class="back-link">← Back to Home</a>
            </div>
        `;
        return;
    }
    
    document.querySelector('main').innerHTML = `
        <div class="container">
            <article class="article-detail">
                <img src="${article.imageUrl}" alt="${article.title}" class="article-detail-image" onerror="this.src='https://placehold.co/600x400?text=No+Image+Available'">
                <span class="article-detail-category">${article.category}</span>
                <h1 class="article-detail-title">${article.title}</h1>
                <p class="article-detail-description">${article.description}</p>
            </article>
            <a href="index.html" class="back-link">← Back to Home</a>
        </div>
    `;
}

// Authentication functionality
function initAuth() {
    // DOM Elements for auth
    const authModal = document.getElementById('authModal');
    const closeBtn = document.querySelector('.close');
    const loginBtns = document.querySelectorAll('.login-btn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    if (!authModal) return;
    
    // Open modal
    loginBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            authModal.style.display = 'block';
        });
    });
    
    // Close modal
    closeBtn.addEventListener('click', () => {
        authModal.style.display = 'none';
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.style.display = 'none';
        }
    });
    
    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all tabs and buttons
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and button
            btn.classList.add('active');
            const tabId = btn.getAttribute('data-tab') === 'login' ? 'loginTab' : 'signupTab';
            document.getElementById(tabId).classList.add('active');
        });
    });
    
    // Handle login
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        if (loginUser(username, password)) {
            authModal.style.display = 'none';
            loginForm.reset();
            loadComments(articleId); // Reload comments to show comment form
        }
    });
    
    // Handle signup
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;
        
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        if (signupUser(username, password)) {
            alert('Account created successfully! Please login.');
            // Switch to login tab
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            document.querySelector('.tab-btn[data-tab="login"]').classList.add('active');
            document.getElementById('loginTab').classList.add('active');
            signupForm.reset();
        } else {
            signupForm.reset();
        }
    });
}

function getCurrentUser() {
    return localStorage.getItem('currentUser');
}

function loginUser(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (users[username] && users[username] === password) {
        localStorage.setItem('currentUser', username);
        return true;
    } else {
        alert('Invalid username or password');
        return false;
    }
}

function signupUser(username, password) {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    if (users[username]) {
        alert('Username already exists');
        return false;
    }
    
    users[username] = password;
    localStorage.setItem('users', JSON.stringify(users));
    return true;
}

function logoutUser() {
    localStorage.removeItem('currentUser');
}

// Comments functionality
function loadComments(articleId) {
    const commentsAuthSection = document.getElementById('commentsAuthSection');
    
    if (!commentsAuthSection) return;
    
    // Check if user is logged in
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        // Show comment form
        commentsAuthSection.innerHTML = `
            <form id="commentForm" class="comment-form">
                <div class="form-group">
                    <p>Posting as: <strong>${currentUser}</strong> <button type="button" class="logout-btn" id="commentLogoutBtn" style="margin-left: 10px; padding: 5px 10px;">Logout</button></p>
                </div>
                <div class="form-group">
                    <textarea id="commentText" placeholder="Add a comment..." required></textarea>
                </div>
                <button type="submit" class="submit-btn">Post Comment</button>
            </form>
        `;
        
        // Add event listener for comment form
        const commentForm = document.getElementById('commentForm');
        commentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const text = document.getElementById('commentText').value;
            
            if (text) {
                addComment(articleId, currentUser, text);
                commentForm.reset();
            }
        });
        
        // Add event listener for logout button
        document.getElementById('commentLogoutBtn').addEventListener('click', function() {
            logoutUser();
            loadComments(articleId); // Reload comments section
        });
    } else {
        // Show login message
        commentsAuthSection.innerHTML = `
            <div class="login-message">
                <p>Please login to post a comment</p>
                <button class="login-btn">Login / Sign Up</button>
            </div>
        `;
        
        // Add event listener for login button
        document.querySelector('.login-message .login-btn').addEventListener('click', function() {
            document.getElementById('authModal').style.display = 'block';
        });
    }
    
    // Load and display existing comments
    displayComments(articleId);
}

function getComments() {
    const commentsJSON = localStorage.getItem('comments');
    return commentsJSON ? JSON.parse(commentsJSON) : [];
}

function addComment(articleId, name, text) {
    const comments = getComments();
    const newComment = {
        id: Date.now(),
        articleId: articleId,
        name: name,
        text: text,
        date: new Date().toISOString()
    };
    
    comments.push(newComment);
    localStorage.setItem('comments', JSON.stringify(comments));
    displayComments(articleId);
}

function displayComments(articleId) {
    const commentsContainer = document.getElementById('commentsContainer');
    if (!commentsContainer) return;
    
    const comments = getComments().filter(comment => comment.articleId == articleId);
    
    if (comments.length === 0) {
        commentsContainer.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
        return;
    }
    
    commentsContainer.innerHTML = comments.map(comment => {
        const date = new Date(comment.date);
        const formattedDate = date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        return `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${comment.name}</span>
                    <span class="comment-date">${formattedDate}</span>
                </div>
                <p class="comment-text">${comment.text}</p>
            </div>
        `;
    }).join('');
}

// Initialize with sample articles if none exist
function initializeSampleArticles() {
    if (localStorage.getItem('articles') === null) {
        const sampleArticles = [
            {
                id: 1,
                title: "Welcome to News Buzz!",
                description: "This is a sample article to demonstrate how articles will appear on News Buzz. You can publish, edit, and delete articles using the admin dashboard.",
                category: "Technology",
                imageUrl: "https://placehold.co/600x400?text=Welcome+to+News+Buzz"
            },
            {
                id: 2,
                title: "How to Use the Admin Dashboard",
                description: "Learn how to manage News Buzz using the admin dashboard. You can add new articles, edit existing ones, and delete articles you no longer need.",
                category: "Technology",
                imageUrl: "https://placehold.co/600x400?text=Admin+Dashboard+Guide"
            }
        ];
        localStorage.setItem('articles', JSON.stringify(sampleArticles));
    }
    
    // Initialize with a default admin user
    if (localStorage.getItem('users') === null) {
        const users = {
            "admin": "admin123"
        };
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Run initialization
initializeSampleArticles();