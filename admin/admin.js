// admin.js - Admin dashboard functionality

// Check if user is logged in
if (!isLoggedIn()) {
    window.location.href = 'login.html';
}

// DOM Elements
const articleForm = document.getElementById('articleForm');
const articlesTableBody = document.getElementById('articlesTableBody');
const commentsTableBody = document.getElementById('commentsTableBody');
const logoutBtn = document.getElementById('logoutBtn');
const adminUser = document.getElementById('adminUser');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Display logged-in user
if (adminUser) {
    adminUser.textContent = 'Admin';
}

// Form fields
const articleIdInput = document.getElementById('articleId');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const categoryInput = document.getElementById('category');
const imageUrlInput = document.getElementById('imageUrl');
const imageUploadInput = document.getElementById('imageUpload');
const imagePreview = document.getElementById('imagePreview');
const previewImg = document.getElementById('previewImg');

// Load articles when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadArticles();
    loadComments(); // Load comments for admin panel
    
    // Add event listener for image upload preview
    imageUploadInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                previewImg.src = event.target.result;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.style.display = 'none';
        }
    });
});

// Handle form submission
articleForm.addEventListener('submit', function(e) {
    e.preventDefault();
    saveArticle();
});

// Handle logout
logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('adminLoggedIn');
    window.location.href = 'login.html';
});

// Handle cancel button
cancelBtn.addEventListener('click', function() {
    resetForm();
});

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('adminLoggedIn') === 'true';
}

// Save article (create or update)
function saveArticle() {
    const id = articleIdInput.value || Date.now().toString();
    const title = titleInput.value;
    const description = descriptionInput.value;
    const category = categoryInput.value;
    
    // Handle image - either URL or uploaded file
    let imageUrl = imageUrlInput.value;
    
    if (imageUploadInput.files.length > 0) {
        // If file is uploaded, convert to data URL
        const file = imageUploadInput.files[0];
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const imageDataUrl = event.target.result;
            
            if (!title || !description || !category) {
                alert('Please fill in all required fields');
                return;
            }
            
            const article = {
                id: id,
                title: title,
                description: description,
                category: category,
                imageUrl: imageDataUrl // Store the data URL
            };
            
            saveArticleData(article);
        };
        
        if (!title || !description || !category) {
            alert('Please fill in all required fields');
            return;
        }
        
        reader.readAsDataURL(file);
    } else {
        // Use URL if provided, otherwise use a placeholder
        if (!imageUrl) {
            imageUrl = 'https://placehold.co/600x400?text=No+Image+Available';
        }
        
        if (!title || !description || !category) {
            alert('Please fill in all required fields');
            return;
        }
        
        const article = {
            id: id,
            title: title,
            description: description,
            category: category,
            imageUrl: imageUrl
        };
        
        saveArticleData(article);
    }
}

// Save article data to localStorage
function saveArticleData(article) {
    let articles = getArticles();
    
    if (articleIdInput.value) {
        // Update existing article
        const index = articles.findIndex(a => a.id == articleIdInput.value);
        if (index !== -1) {
            articles[index] = article;
        }
    } else {
        // Add new article
        articles.unshift(article);
    }
    
    localStorage.setItem('articles', JSON.stringify(articles));
    resetForm();
    loadArticles();
}

// Get articles from localStorage
function getArticles() {
    const articlesJSON = localStorage.getItem('articles');
    return articlesJSON ? JSON.parse(articlesJSON) : [];
}

// Load articles into the table
function loadArticles() {
    const articles = getArticles();
    
    if (articles.length === 0) {
        articlesTableBody.innerHTML = '<tr><td colspan="3">No articles published yet</td></tr>';
        return;
    }
    
    articlesTableBody.innerHTML = articles.map(article => `
        <tr>
            <td>${article.title}</td>
            <td>${article.category}</td>
            <td class="action-buttons">
                <button class="edit-btn" onclick="editArticle(${article.id})">Edit</button>
                <button class="delete-btn" onclick="deleteArticle(${article.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Edit article
function editArticle(id) {
    const articles = getArticles();
    const article = articles.find(a => a.id == id);
    
    if (article) {
        articleIdInput.value = article.id;
        titleInput.value = article.title;
        descriptionInput.value = article.description;
        categoryInput.value = article.category;
        imageUrlInput.value = article.imageUrl;
        
        // Clear file input and hide preview
        imageUploadInput.value = '';
        imagePreview.style.display = 'none';
        
        formTitle.textContent = 'Edit Article';
        submitBtn.textContent = 'Update Article';
        cancelBtn.style.display = 'inline-block';
        
        // Scroll to form
        document.querySelector('.article-form').scrollIntoView({ behavior: 'smooth' });
    }
}

// Delete article
function deleteArticle(id) {
    if (confirm('Are you sure you want to delete this article?')) {
        let articles = getArticles();
        articles = articles.filter(article => article.id != id);
        localStorage.setItem('articles', JSON.stringify(articles));
        loadArticles();
        loadComments(); // Refresh comments table as well
        
        // If we were editing this article, reset the form
        if (articleIdInput.value == id) {
            resetForm();
        }
    }
}

// Comments management functions
function getComments() {
    const commentsJSON = localStorage.getItem('comments');
    return commentsJSON ? JSON.parse(commentsJSON) : [];
}

function loadComments() {
    const comments = getComments();
    const articles = getArticles();
    
    if (comments.length === 0) {
        commentsTableBody.innerHTML = '<tr><td colspan="5">No comments yet</td></tr>';
        return;
    }
    
    commentsTableBody.innerHTML = comments.map(comment => {
        // Find the article title for this comment
        const article = articles.find(a => a.id == comment.articleId);
        const articleTitle = article ? article.title : 'Unknown Article';
        
        // Format the date
        const date = new Date(comment.date);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        return `
            <tr>
                <td>${articleTitle}</td>
                <td class="comment-content">${comment.text}</td>
                <td>${comment.name}</td>
                <td>${formattedDate}</td>
                <td>
                    <button class="delete-btn" onclick="deleteComment(${comment.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteComment(commentId) {
    if (confirm('Are you sure you want to delete this comment?')) {
        let comments = getComments();
        comments = comments.filter(comment => comment.id != commentId);
        localStorage.setItem('comments', JSON.stringify(comments));
        loadComments(); // Refresh the comments table
    }
}

// Reset form to initial state
function resetForm() {
    articleForm.reset();
    articleIdInput.value = '';
    imagePreview.style.display = 'none';
    formTitle.textContent = 'Publish New Article';
    submitBtn.textContent = 'Publish Article';
    cancelBtn.style.display = 'none';
}