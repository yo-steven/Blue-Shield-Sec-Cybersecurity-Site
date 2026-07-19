// Global state
let currentView = 'articles';
let articles = [];
let deletedArticles = [];
let currentArticleId = null;
let confirmCallback = null;
let resources = [];
let deletedResources = [];
let currentResourceId = null;

// DOM elements
const articlesListSection = document.getElementById('articles-list');
const deletedListSection = document.getElementById('deleted-list');
const articleEditorSection = document.getElementById('article-editor');
const articlesContainer = document.getElementById('articles-container');
const deletedContainer = document.getElementById('deleted-container');
const searchInput = document.getElementById('search-articles');
const confirmModal = document.getElementById('confirm-modal');
const confirmMessage = document.getElementById('confirm-message');
const thumbnailPreview = document.getElementById('thumbnail-preview');
const resourcesListSection = document.getElementById('resources-list');
const deletedResourcesListSection = document.getElementById('deleted-resources-list');
const resourceEditorSection = document.getElementById('resource-editor');
const resourcesContainer = document.getElementById('resources-container');
const deletedResourcesContainer = document.getElementById('deleted-resources-container');
const searchResourcesInput = document.getElementById('search-resources');

// Navigation buttons
document.getElementById('btn-articles').addEventListener('click', () => switchView('articles'));
document.getElementById('btn-deleted').addEventListener('click', () => switchView('deleted'));
document.getElementById('btn-deleted-resources').addEventListener('click', () => switchView('deleted-resources'));
document.getElementById('btn-new-article').addEventListener('click', createNewArticle);
document.getElementById('btn-logout').addEventListener('click', logout);
document.getElementById('btn-cancel-edit').addEventListener('click', cancelEdit);
document.getElementById('btn-save-article').addEventListener('click', saveArticle);
document.getElementById('btn-purge-all').addEventListener('click', purgeExpiredArticles);
document.getElementById('btn-cancel-action').addEventListener('click', closeModal);
document.getElementById('btn-confirm-action').addEventListener('click', confirmAction);
document.getElementById('article-thumbnail').addEventListener('input', updateThumbnailPreview);

document.getElementById('btn-resources').addEventListener('click', () => switchView('resources'));
document.getElementById('btn-new-resource').addEventListener('click', createNewResource);
document.getElementById('btn-cancel-resource-edit').addEventListener('click', cancelResourceEdit);
document.getElementById('btn-save-resource').addEventListener('click', saveResource);
document.getElementById('btn-purge-all-resources').addEventListener('click', purgeExpiredResources);

// Search functionality
searchInput.addEventListener('input', filterArticles);
searchResourcesInput.addEventListener('input', filterResources);


// Initialize the dashboard
initDashboard();

async function initDashboard() {
    await loadArticles();
    await loadDeletedArticles();
    await loadResources();
    await loadDeletedResources();
}

function switchView(view) {
    currentView = view;

    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${view}`).classList.add('active');

    // Hide all sections first
    articlesListSection.classList.add('hidden');
    deletedListSection.classList.add('hidden');
    articleEditorSection.classList.add('hidden');
    resourcesListSection.classList.add('hidden');
    deletedResourcesListSection.classList.add('hidden');
    resourceEditorSection.classList.add('hidden');

    // Show selected section
    if (view === 'articles') {
        articlesListSection.classList.remove('hidden');
    } else if (view === 'deleted') {
        deletedListSection.classList.remove('hidden');
    } else if (view === 'resources') {
        resourcesListSection.classList.remove('hidden');
    } else if (view === 'deleted-resources') {
        deletedResourcesListSection.classList.remove('hidden');
    }

    // Show/hide action buttons based on current view
    document.getElementById('btn-new-article').style.display = view === 'articles' ? 'block' : 'none';
    document.getElementById('btn-new-resource').style.display = view === 'resources' ? 'block' : 'none';
}

async function loadArticles() {
    try {
        const response = await fetch('/api/admin/articles');
        const data = await response.json();

        if (data.success) {
            articles = data.articles;
            renderArticles();
        } else {
            showError('Failed to load articles');
        }
    } catch (error) {
        console.error('Error loading articles:', error);
        showError('Error loading articles');
    }
}

async function loadDeletedArticles() {
    try {
        const response = await fetch('/api/admin/deleted-articles');
        const data = await response.json();

        if (data.success) {
            deletedArticles = data.articles;
            renderDeletedArticles();
        } else {
            showError('Failed to load deleted articles');
        }
    } catch (error) {
        console.error('Error loading deleted articles:', error);
        showError('Error loading deleted articles');
    }
}

function renderArticles() {
    if (articles.length === 0) {
        articlesContainer.innerHTML = '<div class="no-items">No articles found. Create the first article!</div>';
        return;
    }

    articlesContainer.innerHTML = articles.map(article => `
        <div class="article-card" data-id="${article._id}">
            <div class="article-thumbnail">
                <img src="${article.thumbnailUrl || '/placeholder.jpg'}" alt="${article.title}" onerror="this.src='/placeholder.jpg'">
            </div>
            <div class="article-info">
                <h3>${article.title}</h3>
                <p class="article-meta">By ${article.author} | ${new Date(article.createdAt).toLocaleDateString()}</p>
                <p class="article-excerpt">${stripHtml(article.content).substring(0, 100)}...</p>
            </div>
            <div class="article-actions">
                <button class="btn-edit" data-id="${article._id}">Edit</button>
                <button class="btn-delete" data-id="${article._id}">Delete</button>
            </div>
        </div>
    `).join('');

    
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => editArticle(e.target.dataset.id));
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => showDeleteConfirmation(e.target.dataset.id));
    });
}

function renderDeletedArticles() {
    if (deletedArticles.length === 0) {
        deletedContainer.innerHTML = '<div class="no-items">No recently deleted articles</div>';
        return;
    }

    deletedContainer.innerHTML = deletedArticles.map(article => `
        <div class="article-card deleted" data-id="${article._id}">
            <div class="article-thumbnail">
                <img src="${article.thumbnailUrl || '/placeholder.jpg'}" alt="${article.title}" onerror="this.src='/placeholder.jpg'">
            </div>
            <div class="article-info">
                <h3>${article.title}</h3>
                <p class="article-meta">By ${article.author} | Deleted on ${new Date(article.deletedAt).toLocaleDateString()}</p>
                <p class="article-meta">Will be purged on ${new Date(article.scheduledPurgeAt).toLocaleDateString()}</p>
            </div>
            <div class="article-actions">
                <button class="btn-restore" data-id="${article._id}">Restore</button>
                <button class="btn-purge" data-id="${article._id}">Purge Now</button>
            </div>
        </div>
    `).join('');

    
    document.querySelectorAll('.btn-restore').forEach(btn => {
        btn.addEventListener('click', (e) => restoreArticle(e.target.dataset.id));
    });

    document.querySelectorAll('.btn-purge').forEach(btn => {
        btn.addEventListener('click', (e) => showPurgeConfirmation(e.target.dataset.id));
    });
}

function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
}

function filterArticles() {
    const searchTerm = searchInput.value.toLowerCase();

    if (!searchTerm) {
        renderArticles();
        return;
    }

    const filteredArticles = articles.filter(article => 
        article.title.toLowerCase().includes(searchTerm) ||
        article.author.toLowerCase().includes(searchTerm) ||
        stripHtml(article.content).toLowerCase().includes(searchTerm)
    );

    articlesContainer.innerHTML = filteredArticles.length === 0 
        ? '<div class="no-items">No matching articles found</div>'
        : filteredArticles.map(article => `
            <div class="article-card" data-id="${article._id}">
                <div class="article-thumbnail">
                    <img src="${article.thumbnailUrl || '/placeholder.jpg'}" alt="${article.title}" onerror="this.src='/placeholder.jpg'">
                </div>
                <div class="article-info">
                    <h3>${article.title}</h3>
                    <p class="article-meta">By ${article.author} | ${new Date(article.createdAt).toLocaleDateString()}</p>
                    <p class="article-excerpt">${stripHtml(article.content).substring(0, 100)}...</p>
                </div>
                <div class="article-actions">
                    <button class="btn-edit" data-id="${article._id}">Edit</button>
                    <button class="btn-delete" data-id="${article._id}">Delete</button>
                </div>
            </div>
        `).join('');

    // Add event listeners to filtered buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => editArticle(e.target.dataset.id));
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => showDeleteConfirmation(e.target.dataset.id));
    });
}

function createNewArticle() {
    // Reset form
    document.getElementById('article-form').reset();
    document.getElementById('article-id').value = '';
    document.getElementById('editor-title').textContent = 'New Article';
    document.getElementById('article-content').value = '';
    thumbnailPreview.innerHTML = '';

    // Show editor
    switchToEditor();
}

function editArticle(id) {
    const article = articles.find(a => a._id === id);
    if (!article) return;

    currentArticleId = id;

    // Fill form with article data
    document.getElementById('article-id').value = id;
    document.getElementById('article-title').value = article.title;
    document.getElementById('article-author').value = article.author;
    document.getElementById('article-thumbnail').value = article.thumbnailUrl || '';
    document.getElementById('article-content').value = article.content;
    document.getElementById('editor-title').textContent = 'Edit Article';

    // Update thumbnail preview
    updateThumbnailPreview();

    // Show editor
    switchToEditor();
}

function switchToEditor() {
    articlesListSection.classList.add('hidden');
    deletedListSection.classList.add('hidden');
    articleEditorSection.classList.remove('hidden');
}

function cancelEdit() {
    currentArticleId = null;
    switchView(currentView);
}

async function saveArticle() {
    const articleId = document.getElementById('article-id').value;
    const title = document.getElementById('article-title').value;
    const author = document.getElementById('article-author').value;
    const thumbnailUrl = document.getElementById('article-thumbnail').value;
    const content = document.getElementById('article-content').value;

    if (!title || !content || !author) {
        alert('Please fill in all required fields');
        return;
    }

    const articleData = {
        title,
        author,
        thumbnailUrl,
        content
    };

    try {
        let response;

        if (articleId) {
            // Update existing article
            response = await fetch(`/api/admin/articles/${articleId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(articleData)
            });
        } else {
            // Create new article
            response = await fetch('/api/admin/articles', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(articleData)
            });
        }

        const data = await response.json();

        if (data.success) {
            await loadArticles();
            switchView('articles');
        } else {
            showError(data.error || 'Failed to save article');
        }
    } catch (error) {
        console.error('Error saving article:', error);
        showError('Error saving article');
    }
}

async function deleteArticle(id) {
    try {
        const response = await fetch(`/api/admin/articles/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadArticles();
            await loadDeletedArticles();
        } else {
            showError(data.error || 'Failed to delete article');
        }
    } catch (error) {
        console.error('Error deleting article:', error);
        showError('Error deleting article');
    }
}

async function restoreArticle(id) {
    try {
        const response = await fetch(`/api/admin/restore-article/${id}`, {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            await loadArticles();
            await loadDeletedArticles();
        } else {
            showError(data.error || 'Failed to restore article');
        }
    } catch (error) {
        console.error('Error restoring article:', error);
        showError('Error restoring article');
    }
}

async function purgeArticle(id) {
    try {
        const response = await fetch(`/api/admin/purge-article/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadDeletedArticles();
        } else {
            showError(data.error || 'Failed to purge article');
        }
    } catch (error) {
        console.error('Error purging article:', error);
        showError('Error purging article');
    }
}

async function purgeExpiredArticles() {
    try {
        const response = await fetch('/api/admin/purge-deleted', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            await loadDeletedArticles();
            alert(`Successfully purged ${data.deletedCount} expired articles`);
        } else {
            showError(data.error || 'Failed to purge expired articles');
        }
    } catch (error) {
        console.error('Error purging expired articles:', error);
        showError('Error purging expired articles');
    }
}


// Load resources
async function loadResources() {
    try {
        const response = await fetch('/api/admin/resources');
        const data = await response.json();

        if (data.success) {
            resources = data.resources;
            renderResources();
        } else {
            showError('Failed to load resources');
        }
    } catch (error) {
        console.error('Error loading resources:', error);
        showError('Error loading resources');
    }
}

// Load deleted resources
async function loadDeletedResources() {
    try {
        const response = await fetch('/api/admin/deleted-resources');
        const data = await response.json();

        if (data.success) {
            deletedResources = data.resources;
            renderDeletedResources();
        } else {
            showError('Failed to load deleted resources');
        }
    } catch (error) {
        console.error('Error loading deleted resources:', error);
        showError('Error loading deleted resources');
    }
}

// Filter resources
function filterResources() {
    const searchTerm = searchResourcesInput.value.toLowerCase();

    if (!searchTerm) {
        renderResources();
        return;
    }

    const filteredResources = resources.filter(resource => 
        resource.title.toLowerCase().includes(searchTerm) ||
        resource.description.toLowerCase().includes(searchTerm) ||
        resource.fileFormat.toLowerCase().includes(searchTerm)
    );

    resourcesContainer.innerHTML = filteredResources.length === 0 
        ? '<div class="no-items">No matching resources found</div>'
        : filteredResources.map(resource => `
            <div class="resource-card" data-id="${resource._id}">
                <div class="resource-info">
                    <h3>${resource.title}</h3>
                    <p class="resource-meta">
                        ${resource.fileSize} | ${resource.fileFormat}
                    </p>
                    <p class="resource-description">${resource.description.substring(0, 100)}...</p>
                </div>
                <div class="resource-actions">
                    <button class="btn-edit-resource" data-id="${resource._id}">Edit</button>
                    <button class="btn-delete-resource" data-id="${resource._id}">Delete</button>
                </div>
            </div>
        `).join('');

    // Add event listeners to filtered buttons
    document.querySelectorAll('.btn-edit-resource').forEach(btn => {
        btn.addEventListener('click', (e) => editResource(e.target.dataset.id));
    });

    document.querySelectorAll('.btn-delete-resource').forEach(btn => {
        btn.addEventListener('click', (e) => showDeleteResourceConfirmation(e.target.dataset.id));
    });
}

// Create new resource
function createNewResource() {
    // Reset form
    document.getElementById('resource-form').reset();
    document.getElementById('resource-id').value = '';
    document.getElementById('resource-editor-title').textContent = 'New Resource';

    // Switch to resource editor
    switchToResourceEditor();
}

// Save resource
async function saveResource() {
    const resourceId = document.getElementById('resource-id').value;
    const title = document.getElementById('resource-title').value;
    const description = document.getElementById('resource-description').value;
    const downloadUrl = document.getElementById('resource-download-url').value;
    const imageUrl = document.getElementById('resource-image-url').value;
    
    if (!title || !description || !downloadUrl) {
        alert('Please fill in all required fields');
        return;
    }
    
    const resourceData = {
        title,
        description,
        downloadUrl,
        imageUrl
    };

  try {
    let response;

    if (resourceId) {
      // Update existing resource
      response = await fetch(`/api/admin/resources/${resourceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resourceData)
      });
    } else {
      // Create new resource
      response = await fetch('/api/admin/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resourceData)
      });
    }

    const data = await response.json();

    if (data.success) {
      await loadResources();
      switchView('resources');
    } else {
      showError(data.error || 'Failed to save resource');
    }
  } catch (error) {
    console.error('Error saving resource:', error);
    showError('Error saving resource');
  }
}

// Edit resource
function editResource(id) {
    const resource = resources.find(r => r._id === id);
    if (!resource) return;
    
    currentResourceId = id;
    
    // Fill form with resource data
    document.getElementById('resource-id').value = id;
    document.getElementById('resource-title').value = resource.title;
    document.getElementById('resource-description').value = resource.description;
    document.getElementById('resource-download-url').value = resource.downloadUrl;
    document.getElementById('resource-image-url').value = resource.imageUrl || '';
    document.getElementById('resource-editor-title').textContent = 'Edit Resource';
    
    // Switch to resource editor
    switchToResourceEditor();
}

// Render resources
function renderResources() {
  if (resources.length === 0) {
    resourcesContainer.innerHTML = '<div class="no-items">No resources found. Create the first resource!</div>';
    return;
  }

  resourcesContainer.innerHTML = resources.map(resource => `
    <div class="resource-card" data-id="${resource._id}">
      <div class="resource-info">
        <h3>${resource.title}</h3>
        <p class="resource-description">${resource.description.substring(0, 100)}${resource.description.length > 100 ? '...' : ''}</p>
        <p class="resource-meta">
          <a href="${resource.downloadUrl}" target="_blank" class="resource-download-link">
            <i class="fas fa-external-link-alt"></i> View Download Link
          </a>
        </p>
      </div>
      <div class="resource-actions">
        <button class="btn-edit-resource" data-id="${resource._id}">Edit</button>
        <button class="btn-delete-resource" data-id="${resource._id}">Delete</button>
      </div>
    </div>
  `).join('');

  
  document.querySelectorAll('.btn-edit-resource').forEach(btn => {
    btn.addEventListener('click', (e) => editResource(e.target.dataset.id));
  });

  document.querySelectorAll('.btn-delete-resource').forEach(btn => {
    btn.addEventListener('click', (e) => showDeleteResourceConfirmation(e.target.dataset.id));
  });
}

// Render deleted resources 
function renderDeletedResources() {
  if (deletedResources.length === 0) {
    deletedResourcesContainer.innerHTML = '<div class="no-items">No recently deleted resources</div>';
    return;
  }

  deletedResourcesContainer.innerHTML = deletedResources.map(resource => `
    <div class="resource-card deleted" data-id="${resource._id}">
      <div class="resource-info">
        <h3>${resource.title}</h3>
        <p class="resource-description">${resource.description.substring(0, 100)}${resource.description.length > 100 ? '...' : ''}</p>
        <p class="resource-meta">
          Deleted on ${new Date(resource.deletedAt).toLocaleDateString()}
          <br>
          Will be purged on ${new Date(resource.scheduledPurgeAt).toLocaleDateString()}
        </p>
      </div>
      <div class="resource-actions">
        <button class="btn-restore-resource" data-id="${resource._id}">Restore</button>
        <button class="btn-purge-resource" data-id="${resource._id}">Purge Now</button>
      </div>
    </div>
  `).join('');

  
  document.querySelectorAll('.btn-restore-resource').forEach(btn => {
    btn.addEventListener('click', (e) => restoreResource(e.target.dataset.id));
  });

  document.querySelectorAll('.btn-purge-resource').forEach(btn => {
    btn.addEventListener('click', (e) => showPurgeResourceConfirmation(e.target.dataset.id));
  });
}

// Switch to resource editor
function switchToResourceEditor() {
    articlesListSection.classList.add('hidden');
    deletedListSection.classList.add('hidden');
    articleEditorSection.classList.add('hidden');
    resourcesListSection.classList.add('hidden');
    deletedResourcesListSection.classList.add('hidden');
    resourceEditorSection.classList.remove('hidden');
}

// Cancel resource edit
function cancelResourceEdit() {
    currentResourceId = null;
    switchView(currentView);
}

// Delete resource
async function deleteResource(id) {
    try {
        const response = await fetch(`/api/admin/resources/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadResources();
            await loadDeletedResources();
        } else {
            showError(data.error || 'Failed to delete resource');
        }
    } catch (error) {
        console.error('Error deleting resource:', error);
        showError('Error deleting resource');
    }
}

// Restore resource
async function restoreResource(id) {
    try {
        const response = await fetch(`/api/admin/restore-resource/${id}`, {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            await loadResources();
            await loadDeletedResources();
        } else {
            showError(data.error || 'Failed to restore resource');
        }
    } catch (error) {
        console.error('Error restoring resource:', error);
        showError('Error restoring resource');
    }
}

// Purge resource
async function purgeResource(id) {
    try {
        const response = await fetch(`/api/admin/purge-resource/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadDeletedResources();
        } else {
            showError(data.error || 'Failed to purge resource');
        }
    } catch (error) {
        console.error('Error purging resource:', error);
        showError('Error purging resource');
    }
}

// Purge expired resources
async function purgeExpiredResources() {
    try {
        const response = await fetch('/api/admin/purge-deleted-resources', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            await loadDeletedResources();
            alert(`Successfully purged ${data.deletedCount} expired resources`);
        } else {
            showError(data.error || 'Failed to purge expired resources');
        }
    } catch (error) {
        console.error('Error purging expired resources:', error);
        showError('Error purging expired resources');
    }
}

// Show delete resource confirmation
function showDeleteResourceConfirmation(id) {
    confirmMessage.textContent = 'Are you sure you want to delete this resource? It will be moved to the Recently Deleted section.';
    confirmCallback = () => {
        deleteResource(id);
        closeModal();
    };
    confirmModal.style.display = 'flex';
}

// Show purge resource confirmation
function showPurgeResourceConfirmation(id) {
    confirmMessage.textContent = 'Are you sure you want to permanently delete this resource? This action cannot be undone.';
    confirmCallback = () => {
        purgeResource(id);
        closeModal();
    };
    confirmModal.style.display = 'flex';
}


function showDeleteConfirmation(id) {
    confirmMessage.textContent = 'Are you sure you want to delete this article? It will be moved to the Recently Deleted section.';
    confirmCallback = () => {
        deleteArticle(id);
        closeModal();
    };
    confirmModal.style.display = 'flex';
}

function showPurgeConfirmation(id) {
    confirmMessage.textContent = 'Are you sure you want to permanently delete this article? This action cannot be undone.';
    confirmCallback = () => {
        purgeArticle(id);
        closeModal();
    };
    confirmModal.style.display = 'flex';
}

function confirmAction() {
    if (confirmCallback) {
        confirmCallback();
    }
}

function closeModal() {
    confirmModal.style.display = 'none';
    confirmCallback = null;
}

function updateThumbnailPreview() {
    const thumbnailUrl = document.getElementById('article-thumbnail').value;
    if (thumbnailUrl) {
        thumbnailPreview.innerHTML = `
            <img src="${thumbnailUrl}" alt="Thumbnail preview" onerror="this.src='/placeholder.jpg'">
        `;
    } else {
        thumbnailPreview.innerHTML = '';
    }
}

function showError(message) {
    alert(message);
}

function logout() {
    window.location.href = '/api/admin/logout';
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
        closeModal();
    }
});