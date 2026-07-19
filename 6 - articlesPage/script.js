// DOM Elements
const articlesListView = document.getElementById('articles-list-view');
const singleArticleView = document.getElementById('single-article-view');
const articlesContainer = document.getElementById('articles-container');
const articleContainer = document.getElementById('article-container');
const backButton = document.getElementById('back-to-articles');

// Load all articles
async function loadArticles() {
    try {
        const response = await fetch('/api/articles');
        const data = await response.json();

        if (data.success) {
            if (data.articles.length === 0) {
                articlesContainer.innerHTML = '<div class="no-articles">No articles available yet. Check back soon!</div>';
                return;
            }

            articlesContainer.innerHTML = data.articles.map(article => `
                <div class="article-card" data-id="${article._id}">
                    <div class="article-thumbnail">
                        <img src="${article.thumbnailUrl || '/image-preholder.png'}" alt="${article.title}" onerror="this.src='/image-preholder.png'">
                    </div>
                    <div class="article-info">
                        <h2>${article.title}</h2>
                        <p class="article-meta">By ${article.author} | ${new Date(article.createdAt).toLocaleDateString()}</p>
                        <p class="article-excerpt">${article.content}</p>
                        <button class="read-more" data-id="${article._id}">Continue Reading...</button>
                    </div>
                </div>
            `).join('');

            // Add event listeners to "Continue Reading" buttons
            document.querySelectorAll('.article-card').forEach(button => {
                button.addEventListener('click', function() {
                    const articleId = this.getAttribute('data-id');
                    loadSingleArticle(articleId);
                });
            });

            // Check URL for article ID
            checkUrlForArticle();

        } else {
            articlesContainer.innerHTML = '<div class="error">Failed to load articles</div>';
        }
    } catch (error) {
        console.error('Error loading articles:', error);
        articlesContainer.innerHTML = '<div class="error">Error loading articles. Please try again later.</div>';
    }
}

// Load a single article
async function loadSingleArticle(articleId) {
    try {
        // Show loading state
        articleContainer.innerHTML = '<div class="loading">Loading article...</div>';

        // Show single article view, hide list view
        articlesListView.style.display = 'none';
        singleArticleView.style.display = 'block';

        // Update URL without refreshing page
        window.history.pushState({ articleId }, '', `/articles?id=${articleId}`);

        // Fetch the article
        const response = await fetch(`/api/articles/${articleId}`);
        const data = await response.json();

        if (data.success) {
            const article = data.article;
            document.title = `${article.title} - BlueShieldSec`;

            articleContainer.innerHTML = `
                <article class="article-content">
                    <header class="article-header">
                        <h1>${article.title}</h1>
                        <div class="article-meta">
                            <span class="article-author">By ${article.author}</span>
                            <span class="article-date">${new Date(article.createdAt).toLocaleDateString()}</span>
                        </div>
                    </header>

                    ${article.thumbnailUrl ? `
                        <div class="article-featured-image">
                            <img src="${article.thumbnailUrl}" alt="${article.title}" onerror="this.src='/image-preholder.png'">
                        </div>
                    ` : ''}

                    <div class="article-body">
                        ${article.content}
                    </div>
                </article>
            `;

            // Scroll to top
            window.scrollTo(0, 0);
        } else {
            articleContainer.innerHTML = `
                <div class="article-error">
                    <h2>Article Not Found</h2>
                    <p>Sorry, the article you're looking for could not be found.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading article:', error);
        articleContainer.innerHTML = `
            <div class="article-error">
                <h2>Error Loading Article</h2>
                <p>Sorry, there was a problem loading the article. Please try again later.</p>
            </div>
        `;
    }
}

// Go back to articles list
function backToArticlesList() {
    // Update URL without refreshing page
    window.history.pushState({}, '', '/articles');

    // Show list view, hide single article view
    articlesListView.style.display = 'block';
    singleArticleView.style.display = 'none';

    // Reset title
    document.title = 'BlueShieldSec - Articles';
}

// Check URL for article ID
function checkUrlForArticle() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');

    if (articleId) {
        loadSingleArticle(articleId);
    }
}

// Add event listener to back button
backButton.addEventListener('click', backToArticlesList);

// Handle browser back/forward buttons
window.addEventListener('popstate', function(event) {
    if (event.state && event.state.articleId) {
        loadSingleArticle(event.state.articleId);
    } else {
        backToArticlesList();
    }
});

// Load articles when page loads
document.addEventListener('DOMContentLoaded', loadArticles);
