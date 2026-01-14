// Configuration
const API_BASE_URL = 'http://localhost:3000';
let currentPage = 1;
let currentQuery = {};
let isDarkMode = false;

// DOM Elements
const newsForm = document.getElementById('newsForm');
const resetBtn = document.getElementById('resetBtn');
const newsResults = document.getElementById('newsResults');
const resultsCount = document.getElementById('resultsCount');
const loadingSpinner = document.getElementById('loadingSpinner');
const messageArea = document.getElementById('messageArea');
const pagination = document.getElementById('pagination');
const noResults = document.getElementById('noResults');
const themeToggle = document.getElementById('themeToggle');
const refreshBtn = document.getElementById('refreshBtn');
const helpBtn = document.getElementById('helpBtn');
const advancedBtn = document.getElementById('advancedBtn');
const sortBtn = document.getElementById('sortBtn');
const viewToggle = document.getElementById('viewToggle');
const tryAgainBtn = document.getElementById('tryAgainBtn');
const helpModal = document.getElementById('helpModal');
const closeModal = document.querySelector('.close-modal');
const aboutLink = document.getElementById('aboutLink');
const privacyLink = document.getElementById('privacyLink');
const contactLink = document.getElementById('contactLink');

// New DOM Elements for Contact & About Pages
const contentArea = document.getElementById('contentArea');
const homePage = document.getElementById('homePage');
const contactPage = document.getElementById('contactPage');
const aboutPage = document.getElementById('aboutPage');
const navLinks = document.querySelectorAll('.nav-link[data-page]');
const footerLinks = document.querySelectorAll('.footer-links a[data-page]');
const contactForm = document.getElementById('contactForm');
const backToHomeBtn = document.getElementById('backToHomeBtn');
const contactFromAboutBtn = document.getElementById('contactFromAboutBtn');
const faqQuestions = document.querySelectorAll('.faq-question');
const showSourcesBtn = document.getElementById('showSourcesBtn');
const sourcesModal = document.getElementById('sourcesModal');
const apiDocsBtn = document.getElementById('apiDocsBtn');
const sourcesListBtn = document.getElementById('sourcesListBtn');
const trendingBtn = document.getElementById('trendingBtn');
const exportBtn = document.getElementById('exportBtn');

// About Page Specific Elements
const backToHomeFromAbout = document.getElementById('backToHomeFromAbout');
const contactFromAbout = document.getElementById('contactFromAbout');
const aboutFaqQuestions = document.querySelectorAll('.faq-question');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme
    initTheme();
    
    // Set default dates (last week)
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);
    
    document.getElementById('fromDate').valueAsDate = lastWeek;
    document.getElementById('toDate').valueAsDate = today;
    
    // Form submission
    if (newsForm) {
        newsForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Reset form
    if (resetBtn) {
        resetBtn.addEventListener('click', resetForm);
    }
    
    // Theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('change', toggleTheme);
    }
    
    // Refresh button
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshPage);
    }
    
    // Help button
    if (helpBtn) {
        helpBtn.addEventListener('click', showHelp);
    }
    
    // Close modal
    if (closeModal) {
        closeModal.addEventListener('click', hideHelp);
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === helpModal) {
            hideHelp();
        }
    });
    
    // Advanced button
    if (advancedBtn) {
        advancedBtn.addEventListener('click', showAdvancedOptions);
    }
    
    // Sort button
    if (sortBtn) {
        sortBtn.addEventListener('click', toggleSort);
    }
    
    // View toggle
    if (viewToggle) {
        viewToggle.addEventListener('click', toggleView);
    }
    
    // Try again button
    if (tryAgainBtn) {
        tryAgainBtn.addEventListener('click', function() {
            document.getElementById('keyword').focus();
            showMessage('Try searching with different keywords or dates', 'info');
        });
    }
    
    // Trending button
    if (trendingBtn) {
        trendingBtn.addEventListener('click', showTrendingNews);
    }
    
    // Export button
    if (exportBtn) {
        exportBtn.addEventListener('click', exportResults);
    }
    
    // Footer links
    if (aboutLink) aboutLink.addEventListener('click', showAbout);
    if (privacyLink) privacyLink.addEventListener('click', showPrivacy);
    if (contactLink) contactLink.addEventListener('click', showContact);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Test the connection on load
    testBackendConnection();
    
    // Auto focus on search input
    setTimeout(() => {
        const keywordInput = document.getElementById('keyword');
        if (keywordInput) {
            keywordInput.focus();
        }
    }, 500);
    
    // ======================
    // NAVIGATION & PAGES
    // ======================
    
    // Navigation Setup
    setupNavigation();
    
    // Contact Form
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    // Back to Home buttons
    if (backToHomeBtn) {
        backToHomeBtn.addEventListener('click', () => navigateTo('home'));
    }
    
    if (backToHomeFromAbout) {
        backToHomeFromAbout.addEventListener('click', () => navigateTo('home'));
    }
    
    // Contact from About buttons
    if (contactFromAboutBtn) {
        contactFromAboutBtn.addEventListener('click', () => navigateTo('contact'));
    }
    
    if (contactFromAbout) {
        contactFromAbout.addEventListener('click', () => navigateTo('contact'));
    }
    
    // FAQ questions
    faqQuestions.forEach(question => {
        question.addEventListener('click', toggleFAQ);
    });
    
    // About page FAQ
    aboutFaqQuestions.forEach(question => {
        question.addEventListener('click', toggleFAQ);
    });
    
    // Sources button
    if (showSourcesBtn) {
        showSourcesBtn.addEventListener('click', showAvailableSources);
    }
    
    // Sources modal close
    const allCloseModals = document.querySelectorAll('.close-modal');
    allCloseModals.forEach(btn => {
        btn.addEventListener('click', hideAllModals);
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            hideAllModals();
        }
    });
    
    // API Docs button
    if (apiDocsBtn) {
        apiDocsBtn.addEventListener('click', showApiDocs);
    }
    
    // Sources List button
    if (sourcesListBtn) {
        sourcesListBtn.addEventListener('click', showAvailableSources);
    }
    
    // Load page from URL hash
    loadPageFromHash();
    
    // Add help link event listener
    const helpLink = document.getElementById('helpLink');
    if (helpLink) {
        helpLink.addEventListener('click', showHelp);
    }
});

// ======================
// THEME FUNCTIONS
// ======================

// Initialize theme from localStorage
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    isDarkMode = savedTheme === 'dark';
    
    if (themeToggle) {
        themeToggle.checked = isDarkMode;
    }
    
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Update theme toggle labels
    updateThemeLabels();
}

// Toggle theme between dark and light
function toggleTheme() {
    isDarkMode = themeToggle.checked;
    const theme = isDarkMode ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    updateThemeLabels();
    showMessage(`${theme.charAt(0).toUpperCase() + theme.slice(1)} mode activated`, 'info');
}

// Update theme toggle labels
function updateThemeLabels() {
    const sunIcon = document.querySelector('.fa-sun');
    const moonIcon = document.querySelector('.fa-moon');
    
    if (isDarkMode) {
        if (sunIcon) sunIcon.style.opacity = '0.5';
        if (moonIcon) moonIcon.style.opacity = '1';
    } else {
        if (sunIcon) sunIcon.style.opacity = '1';
        if (moonIcon) moonIcon.style.opacity = '0.5';
    }
}

// ======================
// NAVIGATION FUNCTIONS
// ======================

function setupNavigation() {
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateTo(page);
            window.location.hash = page;
        });
    });
    
    // Footer links
    footerLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateTo(page);
            window.location.hash = page;
        });
    });
    
    // Handle browser back/forward
    window.addEventListener('hashchange', loadPageFromHash);
}

function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    // Remove active class from all nav links
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected page
    let pageElement;
    switch(page) {
        case 'home':
            pageElement = homePage;
            break;
        case 'contact':
            pageElement = contactPage;
            break;
        case 'about':
            pageElement = aboutPage;
            break;
        default:
            pageElement = homePage;
    }
    
    if (pageElement) {
        pageElement.classList.add('active');
        
        // Update active nav link
        const activeNavLink = document.querySelector(`.nav-link[data-page="${page}"]`);
        if (activeNavLink) {
            activeNavLink.classList.add('active');
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Show welcome message
        if (page === 'contact') {
            showMessage('Welcome to Contact Page. Send us a message!', 'info');
        } else if (page === 'about') {
            showMessage('Learn more about our News Search application', 'info');
        }
    }
}

function loadPageFromHash() {
    const hash = window.location.hash.substring(1);
    if (hash === 'contact' || hash === 'home' || hash === 'about') {
        navigateTo(hash);
    } else {
        navigateTo('home');
    }
}

// ======================
// CONTACT PAGE FUNCTIONS
// ======================

function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value;
    
    // Simple validation
    if (!name || !email || !message) {
        showMessage('Please fill all required fields', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }
    
    // In a real app, you would send this to a backend
    console.log('Contact form submitted:', { name, email, subject, message });
    
    // Show success message
    showMessage('Thank you for your message! We will get back to you soon.', 'success');
    
    // Reset form
    contactForm.reset();
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function toggleFAQ(e) {
    const question = e.currentTarget;
    const answer = question.nextElementSibling;
    
    // Toggle current FAQ
    question.classList.toggle('active');
    answer.classList.toggle('active');
    
    // Close other FAQs in the same container
    const parent = question.closest('.faq-list');
    if (parent) {
        const siblings = parent.querySelectorAll('.faq-question');
        siblings.forEach(q => {
            if (q !== question) {
                q.classList.remove('active');
                q.nextElementSibling.classList.remove('active');
            }
        });
    }
}

// ======================
// MODAL FUNCTIONS
// ======================

function hideAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
    document.body.style.overflow = 'auto';
}

// ======================
// SOURCES MODAL FUNCTIONS
// ======================

async function showAvailableSources() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/news/sources`);
        const data = await response.json();
        
        if (data.status === 'success') {
            displaySources(data.sources);
        } else {
            // Use hardcoded sources if API fails
            displaySources(getHardcodedSources());
        }
    } catch (error) {
        console.error('Error fetching sources:', error);
        displaySources(getHardcodedSources());
    }
    
    if (sourcesModal) {
        sourcesModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function getHardcodedSources() {
    return [
        { id: 'bbc-news', name: 'BBC News' },
        { id: 'cnn', name: 'CNN' },
        { id: 'reuters', name: 'Reuters' },
        { id: 'associated-press', name: 'Associated Press' },
        { id: 'al-jazeera-english', name: 'Al Jazeera English' },
        { id: 'techcrunch', name: 'TechCrunch' },
        { id: 'the-verge', name: 'The Verge' },
        { id: 'wired', name: 'WIRED' },
        { id: 'bloomberg', name: 'Bloomberg' },
        { id: 'business-insider', name: 'Business Insider' },
        { id: 'espn', name: 'ESPN' },
        { id: 'fox-news', name: 'Fox News' },
        { id: 'national-geographic', name: 'National Geographic' },
        { id: 'the-wall-street-journal', name: 'Wall Street Journal' },
        { id: 'time', name: 'TIME' },
        { id: 'the-hill', name: 'The Hill' },
        { id: 'politico', name: 'Politico' },
        { id: 'axios', name: 'Axios' },
        { id: 'vox', name: 'Vox' },
        { id: 'new-scientist', name: 'New Scientist' }
    ];
}

function displaySources(sources) {
    const sourcesList = document.querySelector('.sources-list');
    if (!sourcesList) return;
    
    sourcesList.innerHTML = '';
    
    sources.forEach(source => {
        const sourceItem = document.createElement('div');
        sourceItem.className = 'source-item';
        sourceItem.innerHTML = `
            <div class="source-id">${source.id}</div>
            <div class="source-name">${source.name}</div>
        `;
        
        sourceItem.addEventListener('click', function() {
            const sourcesInput = document.getElementById('sources');
            if (sourcesInput) {
                const currentSources = sourcesInput.value.trim();
                if (currentSources) {
                    sourcesInput.value = currentSources + ', ' + source.id;
                } else {
                    sourcesInput.value = source.id;
                }
                showMessage(`Added ${source.name} to sources`, 'success');
                this.classList.add('selected');
                setTimeout(() => this.classList.remove('selected'), 1000);
            }
        });
        
        sourcesList.appendChild(sourceItem);
    });
}

function showApiDocs() {
    window.open('https://newsapi.org/docs', '_blank');
}

// ======================
// ADDITIONAL FEATURES
// ======================

function showTrendingNews() {
    const keywordInput = document.getElementById('keyword');
    if (keywordInput) {
        keywordInput.value = 'breaking news technology';
        handleFormSubmit(new Event('submit'));
        showMessage('Showing trending technology news', 'info');
    }
}

function exportResults() {
    const articles = document.querySelectorAll('.news-card');
    if (articles.length === 0) {
        showMessage('No articles to export', 'error');
        return;
    }
    
    let exportText = '📰 News Search Results\n';
    exportText += '='.repeat(50) + '\n\n';
    exportText += `Export Date: ${new Date().toLocaleDateString()}\n`;
    exportText += `Total Articles: ${articles.length}\n\n`;
    
    articles.forEach((article, index) => {
        const title = article.querySelector('.news-title')?.textContent || 'No Title';
        const source = article.querySelector('.source-name')?.textContent || 'Unknown Source';
        const date = article.querySelector('.publish-date')?.textContent?.replace('📅 ', '') || 'Unknown Date';
        const description = article.querySelector('.news-description')?.textContent || 'No Description';
        const author = article.querySelector('.author')?.textContent?.replace('👤 ', '') || 'Unknown Author';
        
        exportText += `Article ${index + 1}\n`;
        exportText += '-'.repeat(30) + '\n';
        exportText += `Title: ${title}\n`;
        exportText += `Source: ${source}\n`;
        exportText += `Date: ${date}\n`;
        exportText += `Author: ${author}\n\n`;
        exportText += `Description: ${description}\n\n`;
        exportText += '-'.repeat(50) + '\n\n';
    });
    
    // Create download
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStr = new Date().toISOString().split('T')[0];
    a.download = `news-results-${dateStr}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showMessage('Results exported successfully! Check your downloads folder.', 'success');
}

// ======================
// EXISTING FUNCTIONS
// ======================

// Refresh page
function refreshPage() {
    location.reload();
}

// Show help modal
function showHelp() {
    if (helpModal) {
        helpModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

// Hide help modal
function hideHelp() {
    if (helpModal) {
        helpModal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// Show advanced options
function showAdvancedOptions() {
    showMessage('Advanced features coming soon!', 'info');
}

// Toggle sort options
function toggleSort() {
    const icon = sortBtn.querySelector('i');
    const text = sortBtn.querySelector('span') || document.createElement('span');
    
    if (icon.classList.contains('fa-sort-amount-down')) {
        icon.className = 'fas fa-sort-amount-up';
        text.textContent = 'Sort (Asc)';
        showMessage('Sorting by date: Ascending', 'info');
    } else {
        icon.className = 'fas fa-sort-amount-down';
        text.textContent = 'Sort (Desc)';
        showMessage('Sorting by date: Descending', 'info');
    }
    
    if (!sortBtn.querySelector('span')) {
        sortBtn.appendChild(text);
    }
}

// Toggle view between grid and list
function toggleView() {
    const icon = viewToggle.querySelector('i');
    const text = viewToggle.querySelector('span') || document.createElement('span');
    const newsGrid = document.getElementById('newsResults');
    
    if (icon.classList.contains('fa-th-large')) {
        icon.className = 'fas fa-list';
        text.textContent = ' List';
        if (newsGrid) {
            newsGrid.classList.add('list-view');
            newsGrid.classList.remove('grid-view');
        }
        showMessage('Switched to list view', 'info');
    } else {
        icon.className = 'fas fa-th-large';
        text.textContent = ' Grid';
        if (newsGrid) {
            newsGrid.classList.remove('list-view');
            newsGrid.classList.add('grid-view');
        }
        showMessage('Switched to grid view', 'info');
    }
    
    if (!viewToggle.querySelector('span')) {
        viewToggle.appendChild(text);
    }
}

// Footer link handlers
function showAbout(e) {
    e.preventDefault();
    showMessage('News Search App v2.0 • Developed for professional news aggregation', 'info');
}

function showPrivacy(e) {
    e.preventDefault();
    showMessage('Your search data is stored locally and not shared with third parties', 'info');
}

function showContact(e) {
    e.preventDefault();
    showMessage('Contact: support@newssearchapp.com', 'info');
}

// Handle keyboard shortcuts
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + / to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        const keywordInput = document.getElementById('keyword');
        if (keywordInput) {
            keywordInput.focus();
            showMessage('Search input focused', 'info');
        }
    }
    
    // D key to toggle dark mode
    if (e.key === 'd' || e.key === 'D') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            if (themeToggle) {
                themeToggle.checked = !themeToggle.checked;
                toggleTheme();
            }
        }
    }
    
    // Escape key to close modals
    if (e.key === 'Escape') {
        hideAllModals();
    }
    
    // R key to refresh
    if (e.key === 'r' || e.key === 'R') {
        if (e.ctrlKey || e.metaKey) {
            // Allow Ctrl/Cmd + R for browser refresh
            return;
        }
        e.preventDefault();
        refreshPage();
    }
    
    // 1, 2, 3 for navigation
    if (e.key === '1' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        navigateTo('home');
        window.location.hash = 'home';
    }
    if (e.key === '2' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        navigateTo('contact');
        window.location.hash = 'contact';
    }
    if (e.key === '3' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        navigateTo('about');
        window.location.hash = 'about';
    }
    
    // E key to export
    if (e.key === 'e' || e.key === 'E') {
        if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            e.preventDefault();
            exportResults();
        }
    }
}

// Test backend connection
async function testBackendConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        if (response.ok) {
            console.log('Backend connection successful');
        } else {
            console.warn('Backend connection issue');
        }
    } catch (error) {
        console.error('Backend is not running or CORS issue:', error);
        showMessage('⚠️ Backend server is not running. Please start the backend server first.', 'error');
    }
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    // Show loading spinner
    if (loadingSpinner) loadingSpinner.style.display = 'flex';
    hideMessage();
    hideNoResults();
    
    // Get form values
    const formData = {
        keyword: document.getElementById('keyword')?.value.trim() || '',
        language: document.getElementById('language')?.value || 'en',
        fromDate: document.getElementById('fromDate')?.value || '',
        toDate: document.getElementById('toDate')?.value || '',
        sources: document.getElementById('sources')?.value.trim() || '',
        pageSize: document.getElementById('pageSize')?.value || '10',
        page: currentPage
    };
    
    console.log('Form data:', formData);
    
    // Validate form
    if (!formData.keyword && !formData.sources) {
        showMessage('Please enter a keyword or specify news sources.', 'error');
        if (loadingSpinner) loadingSpinner.style.display = 'none';
        return;
    }
    
    // Save current query for pagination
    currentQuery = formData;
    
    // Build query string
    const queryParams = new URLSearchParams();
    for (const key in formData) {
        if (formData[key] && formData[key] !== '') {
            queryParams.append(key, formData[key]);
        }
    }
    
    try {
        console.log('Fetching from:', `${API_BASE_URL}/api/news/search?${queryParams}`);
        
        // Make API request
        const response = await fetch(`${API_BASE_URL}/api/news/search?${queryParams}`);
        console.log('Response status:', response.status);
        
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.status === 'success') {
            displayNewsResults(data);
            showMessage(`✅ Successfully retrieved ${data.totalResults} news articles`, 'success');
            
            // Scroll to results
            setTimeout(() => {
                document.querySelector('.results-container').scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 300);
        } else {
            showMessage(`❌ ${data.message || 'Failed to fetch news. Please try again.'}`, 'error');
            clearResults();
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        showMessage('❌ Unable to connect to the server. Please check: 1) Backend is running (npm start) 2) NewsAPI key is set in .env file', 'error');
        clearResults();
    } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
    }
}

// Display news results
function displayNewsResults(data) {
    // Update results count
    if (resultsCount) {
        resultsCount.textContent = `${data.totalResults || 0} results`;
    }
    
    // Clear previous results
    if (newsResults) {
        newsResults.innerHTML = '';
    }
    
    if (!data.articles || data.articles.length === 0 || data.totalResults === 0) {
        showNoResults();
        if (pagination) pagination.style.display = 'none';
        return;
    }
    
    // Display articles
    data.articles.forEach(article => {
        const newsCard = createNewsCard(article);
        if (newsResults) {
            newsResults.appendChild(newsCard);
        }
    });
    
    // Update pagination
    updatePagination(data);
    
    // Show results
    if (newsResults) {
        newsResults.style.display = 'grid';
    }
    if (noResults) {
        noResults.style.display = 'none';
    }
}

// Create a news card element
function createNewsCard(article) {
    const card = document.createElement('div');
    card.className = 'news-card';
    
    // Format date
    const publishDate = article.publishedAt ? new Date(article.publishedAt) : null;
    const formattedDate = publishDate ? publishDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }) : 'Unknown date';
    
    // Create safe content
    const title = article.title ? escapeHtml(article.title) : 'No title available';
    const description = article.description ? escapeHtml(article.description) : 'No description available';
    const author = article.author ? escapeHtml(article.author) : '';
    const sourceName = article.source?.name ? escapeHtml(article.source.name) : 'Unknown source';
    const imageUrl = article.urlToImage || 'https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=400&h=200&fit=crop';
    
    // Create card HTML
    card.innerHTML = `
        <div class="news-image">
            <img src="${imageUrl}" alt="${title}" onerror="this.src='https://images.unsplash.com/photo-1588681664899-f142ff2dc9b1?w=400&h=200&fit=crop'">
        </div>
        
        <div class="news-content">
            <div class="news-source">
                <span class="source-name">${sourceName}</span>
                <span class="publish-date">
                    <i class="far fa-calendar-alt"></i> ${formattedDate}
                </span>
            </div>
            
            <h3 class="news-title">${title}</h3>
            
            <p class="news-description">${description}</p>
            
            <div class="news-actions">
                ${author ? `<span class="author"><i class="fas fa-user-edit"></i> ${author}</span>` : '<span class="author"></span>'}
                ${article.url ? `<a href="${article.url}" target="_blank" rel="noopener noreferrer" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>` : ''}
            </div>
        </div>
    `;
    
    return card;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Update pagination controls
function updatePagination(data) {
    if (!pagination) return;
    
    const totalPages = data.totalPages || 1;
    
    if (totalPages <= 1) {
        pagination.style.display = 'none';
        return;
    }
    
    pagination.style.display = 'flex';
    
    let paginationHTML = `
        <button id="prevPage" ${currentPage <= 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i> Previous
        </button>
        
        <span class="pagination-info">Page ${currentPage} of ${totalPages}</span>
        
        <button id="nextPage" ${currentPage >= totalPages ? 'disabled' : ''}>
            Next <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    pagination.innerHTML = paginationHTML;
    
    // Add event listeners to pagination buttons
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                handleFormSubmit(new Event('submit'));
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                handleFormSubmit(new Event('submit'));
            }
        });
    }
}

// Reset form to default values
function resetForm() {
    if (newsForm) {
        newsForm.reset();
    }
    
    // Reset dates to default (last week)
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);
    
    const fromDateInput = document.getElementById('fromDate');
    const toDateInput = document.getElementById('toDate');
    const languageSelect = document.getElementById('language');
    const pageSizeSelect = document.getElementById('pageSize');
    
    if (fromDateInput) fromDateInput.valueAsDate = lastWeek;
    if (toDateInput) toDateInput.valueAsDate = today;
    if (languageSelect) languageSelect.value = 'en';
    if (pageSizeSelect) pageSizeSelect.value = '10';
    
    // Reset page
    currentPage = 1;
    
    // Clear results
    clearResults();
    hideMessage();
    hideNoResults();
    
    // Focus on keyword input
    const keywordInput = document.getElementById('keyword');
    if (keywordInput) {
        keywordInput.focus();
    }
    
    showMessage('Form reset to default values', 'info');
}

// Clear results
function clearResults() {
    if (newsResults) {
        newsResults.innerHTML = '';
    }
    if (resultsCount) {
        resultsCount.textContent = '0 results';
    }
    if (pagination) {
        pagination.style.display = 'none';
    }
    if (noResults) {
        noResults.style.display = 'none';
    }
}

// Show message
function showMessage(message, type) {
    if (!messageArea) return;
    
    messageArea.textContent = message;
    messageArea.className = `message-area ${type} show`;
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            hideMessage();
        }, 5000);
    }
}

// Hide message
function hideMessage() {
    if (messageArea) {
        messageArea.style.display = 'none';
        messageArea.className = 'message-area';
    }
}

// Show no results message
function showNoResults() {
    if (!noResults) return;
    
    noResults.style.display = 'block';
    noResults.classList.add('show');
    
    if (newsResults) {
        newsResults.style.display = 'none';
    }
}

// Hide no results message
function hideNoResults() {
    if (noResults) {
        noResults.style.display = 'none';
        noResults.classList.remove('show');
    }
}

// Debug helper
window.debugNewsApp = function() {
    console.log('=== News App Debug Info ===');
    console.log('API Base URL:', API_BASE_URL);
    console.log('Current Page:', currentPage);
    console.log('Dark Mode:', isDarkMode);
    console.log('Theme:', document.documentElement.getAttribute('data-theme'));
    console.log('LocalStorage Theme:', localStorage.getItem('theme'));
    console.log('Form exists:', !!newsForm);
    console.log('Results element exists:', !!newsResults);
    console.log('Current URL Hash:', window.location.hash);
    console.log('Active Page:', document.querySelector('.page.active')?.id);
    
    // Test backend
    fetch(`${API_BASE_URL}/api/health`)
        .then(res => res.json())
        .then(data => console.log('Backend health:', data))
        .catch(err => console.log('Backend error:', err.message));
};