async function fetchResources() {
  try {
    const response = await fetch('/api/resources');
    const data = await response.json();

    if (data.success) {
      const apiResources = {};

      data.resources.forEach(resource => {
        // Use the resource ID as the key
        const resourceId = resource._id;

        apiResources[resourceId] = {
          title: resource.title,
          description: resource.description,
          downloadUrl: resource.downloadUrl,
          imageUrl: resource.imageUrl || '', // Include the image URL
          date: new Date(resource.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }),
          fileType: resource.fileType || 'pdf' // Default to PDF if not specified
        };
      });

      return apiResources;
    } else {
      console.error('Failed to fetch resources:', data.error);
      return {};
    }
  } catch (error) {
    console.error('Error fetching resources:', error);
    return {};
  }
}

function renderResources(resources) {
  const resourcesGrid = document.querySelector('.resources-section-grid');

  // If no resources, show message
  if (Object.keys(resources).length === 0) {
    resourcesGrid.innerHTML = '<div class="no-resources">No resources available at this time.</div>';
    return;
  }

  let html = '';

  // Generate HTML for each resource
  Object.entries(resources).forEach(([resourceId, resource], index) => {
    // Calculate visual class - if no imageUrl, use a pattern (1-6)
    const visualClass = !resource.imageUrl ? `resources-section-item-visual-${(index % 6) + 1}` : '';
    const backgroundStyle = resource.imageUrl ? `style="background-image: url('${resource.imageUrl}');"` : '';

    html += `
      <!-- Resource Item -->
      <div class="resources-section-item" data-id="${resourceId}">
        <div class="resources-section-item-visual ${visualClass}" ${backgroundStyle}>
          <div class="resources-section-item-icon">
            <i class="fas fa-file-alt"></i>
          </div>
        </div>
        <div class="resources-section-item-content">
          <h3 class="resources-section-item-title">${resource.title}</h3>
          <p class="resources-section-item-description">${resource.description.substring(0, 150)}${resource.description.length > 150 ? '...' : ''}</p>
          <div class="resources-section-item-meta">
            <span class="resources-section-item-date">
              <i class="fas fa-calendar"></i> ${resource.date}
            </span>
          </div>
          <div class="resources-section-buttons">
            <button class="resources-section-preview-btn" data-id="${resourceId}">
              <i class="fas fa-eye"></i> Preview
            </button>
            <a href="${resource.downloadUrl}" target="_blank" class="resources-section-download-btn">
              <i class="fas fa-download"></i> Download
            </a>
          </div>
        </div>
      </div>
    `;
  });

  resourcesGrid.innerHTML = html;

  // Add event listeners to preview buttons
  document.querySelectorAll('.resources-section-preview-btn').forEach(button => {
    button.addEventListener('click', function() {
      const resourceId = this.getAttribute('data-id');
      openResourceModal(resourceId, resources);
    });
  });
}

// Function to open the modal with resource details
function openResourceModal(resourceId, resources) {
  const resource = resources[resourceId];
  if (!resource) return;

  // Get modal elements
  const modalOverlay = document.querySelector('.resources-section-modal-overlay');
  const modalTitle = document.querySelector('.resources-section-modal-title');
  const modalPreview = document.querySelector('.resources-section-modal-preview');
  const modalDescription = document.querySelector('.resources-section-modal-description');
  const modalDate = document.querySelector('.resources-section-modal-meta-date span');
  const modalDownload = document.querySelector('.resources-section-modal-download');

  // Set modal content
  modalTitle.textContent = resource.title;
  modalDescription.textContent = resource.description;
  modalDate.textContent = resource.date;
  modalDownload.href = resource.downloadUrl;

  // Determine preview type based on file type
  let previewClass = 'resources-section-modal-preview-pdf';
  let previewIcon = 'fa-file-pdf';

  // Set preview content
  if (resource.imageUrl) {
    modalPreview.innerHTML = `<img src="${resource.imageUrl}" alt="${resource.title}" style="width:100%;height:300px;object-fit:cover;">`;
  } else {
    modalPreview.innerHTML = `
      <div class="${previewClass}">
        <i class="fas ${previewIcon} fa-3x"></i>
        <div style="margin-top:15px;">Preview not available</div>
      </div>
    `;
  }

  // Show modal
  modalOverlay.classList.add('active');
}

// Function to close the modal
function closeResourceModal() {
  const modalOverlay = document.querySelector('.resources-section-modal-overlay');
  modalOverlay.classList.remove('active');
}

// JavaScript for Resources Section
document.addEventListener('DOMContentLoaded', async function() {
  // Show loading indicator
  const resourcesGrid = document.querySelector('.resources-section-grid');
  resourcesGrid.innerHTML = '<div class="loading-resources">Loading resources...</div>';

  // Try to fetch resources from API
  const resources = await fetchResources();

  // Render resources in the grid
  renderResources(resources);

  // Add event listener to close modal when clicking the close button
  const modalCloseButton = document.querySelector('.resources-section-modal-close');
  modalCloseButton.addEventListener('click', closeResourceModal);

  // Add event listener to close modal when clicking outside the modal
  const modalOverlay = document.querySelector('.resources-section-modal-overlay');
  modalOverlay.addEventListener('click', function(event) {
    if (event.target === modalOverlay) {
      closeResourceModal();
    }
  });
});