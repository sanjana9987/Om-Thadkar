// ====================================================================
// OM THADKAR ADMIN - GALLERY MANAGEMENT
// Complete CRUD for Artworks and Category Folders
// ====================================================================

let artworksList = [];
let categoriesList = [];
let artworkModal = null;
let categoryModal = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (window.bootstrap) {
    const artModalEl = document.getElementById('artworkFormModal');
    if (artModalEl) artworkModal = new bootstrap.Modal(artModalEl);

    const catModalEl = document.getElementById('categoryManagerModal');
    if (catModalEl) categoryModal = new bootstrap.Modal(catModalEl);
  }

  await loadCategories();
  await loadArtworks();
  initArtworkForm();
  initCategoryForm();
  initFilters();
});

// Load Categories
async function loadCategories() {
  const res = await adminFetch('/api/artworks/categories');
  if (!res) return;
  const data = await res.json();
  if (data.success && data.categories) {
    categoriesList = data.categories;
    populateCategoryDropdowns(categoriesList);
    renderCategoryTable(categoriesList);
  }
}

function populateCategoryDropdowns(categories) {
  const artCatSelect = document.getElementById('artworkCategoryInput');
  const filterCatSelect = document.getElementById('adminFilterCategory');

  if (artCatSelect) {
    artCatSelect.innerHTML = '<option value="">-- Select Folder / Category --</option>';
    categories.forEach(c => {
      artCatSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });
  }

  if (filterCatSelect) {
    filterCatSelect.innerHTML = '<option value="all">All Folders / Categories</option>';
    categories.forEach(c => {
      filterCatSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });
  }
}

// Load Artworks (including hidden)
async function loadArtworks() {
  const tableBody = document.getElementById('artworksTableBody');
  if (!tableBody) return;

  tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4"><div class="spinner-border spinner-border-sm text-dark"></div> Loading artwork inventory...</td></tr>';

  const res = await adminFetch('/api/artworks?includeHidden=true');
  if (!res) return;
  const data = await res.json();
  if (data.success && data.artworks) {
    artworksList = data.artworks;
    renderArtworksTable(artworksList);
  } else {
    tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">No artworks found.</td></tr>';
  }
}

// Render Table
function renderArtworksTable(artworks) {
  const tableBody = document.getElementById('artworksTableBody');
  const countBadge = document.getElementById('artworkCountBadge');
  if (!tableBody) return;

  if (countBadge) countBadge.textContent = `${artworks.length} Artworks`;

  if (artworks.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">No artworks matching current criteria.</td></tr>';
    return;
  }

  tableBody.innerHTML = artworks.map(art => `
    <tr>
      <td style="width: 50px;">
        <input type="number" class="form-control form-control-sm text-center px-1" value="${art.display_order}" style="width: 50px;" onchange="updateArtworkOrder(${art.id}, this.value)">
      </td>
      <td style="width: 70px;">
        <img src="${art.image_url}" alt="${art.title}" class="artwork-table-thumb" onclick="previewImage('${art.image_url}', '${art.title}')" style="cursor:pointer;" title="Click to preview">
      </td>
      <td>
        <div class="fw-semibold text-dark">${art.title}</div>
        <div class="text-muted small">${art.medium}</div>
      </td>
      <td>
        <span class="badge bg-light text-dark border">${art.category_name || 'Unassigned'}</span>
      </td>
      <td><strong>${art.year}</strong></td>
      <td class="small text-muted">${art.dimensions}</td>
      <td>
        <button class="btn btn-sm ${art.is_visible ? 'btn-outline-dark' : 'btn-secondary'} rounded-0 px-2" onclick="toggleArtworkVisibility(${art.id})" title="Toggle Visibility">
          <i class="fa-regular ${art.is_visible ? 'fa-eye' : 'fa-eye-slash'} me-1"></i>
          ${art.is_visible ? 'Visible' : 'Hidden'}
        </button>
        ${art.is_featured ? '<span class="badge bg-dark ms-1">Featured</span>' : ''}
      </td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-dark rounded-0 px-2" onclick="editArtwork(${art.id})" title="Edit Details">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger rounded-0 px-2 ms-1" onclick="deleteArtwork(${art.id}, '${escapeHtml(art.title)}')" title="Delete Artwork">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// Artwork Form Submit (Create & Update)
function initArtworkForm() {
  const form = document.getElementById('artworkForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('artworkFormAlert');
    const id = document.getElementById('artworkIdInput').value;

    if (alertBox) alertBox.classList.add('d-none');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';
    }

    const formData = new FormData(form);

    const url = id ? `/api/artworks/${id}` : '/api/artworks';
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await adminFetch(url, {
        method,
        body: formData
      });
      const data = await res.json();

      if (data.success) {
        if (artworkModal) artworkModal.hide();
        form.reset();
        await loadArtworks();
        await loadCategories();
        if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
      } else {
        if (alertBox) {
          alertBox.className = 'alert alert-danger';
          alertBox.textContent = data.message || 'Failed to save artwork.';
          alertBox.classList.remove('d-none');
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.className = 'alert alert-danger';
        alertBox.textContent = 'Server error while saving artwork.';
        alertBox.classList.remove('d-none');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Save Artwork';
      }
    }
  });
}

function openAddArtworkModal() {
  const form = document.getElementById('artworkForm');
  if (form) form.reset();
  document.getElementById('artworkIdInput').value = '';
  document.getElementById('artworkModalTitle').textContent = 'Add New Artwork';
  document.getElementById('currentArtworkImgPreview').innerHTML = '';
  const fileInput = document.getElementById('artworkFileInput');
  if (fileInput) fileInput.required = true;
  if (artworkModal) artworkModal.show();
}

async function editArtwork(id) {
  const res = await adminFetch(`/api/artworks/${id}`);
  if (!res) return;
  const data = await res.json();
  if (!data.success || !data.artwork) return;

  const art = data.artwork;
  const form = document.getElementById('artworkForm');

  document.getElementById('artworkIdInput').value = art.id;
  document.getElementById('artworkTitleInput').value = art.title;
  document.getElementById('artworkYearInput').value = art.year;
  document.getElementById('artworkDimensionsInput').value = art.dimensions;
  document.getElementById('artworkMediumInput').value = art.medium;
  document.getElementById('artworkCategoryInput').value = art.category_id || '';
  document.getElementById('artworkOrderInput').value = art.display_order;
  document.getElementById('artworkDescriptionInput').value = art.description || '';
  document.getElementById('artworkFeaturedInput').checked = !!art.is_featured;
  document.getElementById('artworkVisibleInput').checked = !!art.is_visible;

  const fileInput = document.getElementById('artworkFileInput');
  if (fileInput) fileInput.required = false; // Optional when updating

  const previewBox = document.getElementById('currentArtworkImgPreview');
  if (previewBox) {
    previewBox.innerHTML = `
      <div class="mt-2 text-start">
        <label class="small text-muted d-block mb-1">Current Artwork Image:</label>
        <img src="${art.image_url}" alt="${art.title}" style="height: 80px; border: 1px solid #ddd;">
      </div>
    `;
  }

  document.getElementById('artworkModalTitle').textContent = `Edit: ${art.title}`;
  if (artworkModal) artworkModal.show();
}

async function deleteArtwork(id, title) {
  if (!confirm(`Are you sure you want to permanently delete "${title}"? This cannot be undone.`)) {
    return;
  }

  const res = await adminFetch(`/api/artworks/${id}`, { method: 'DELETE' });
  if (res) {
    const data = await res.json();
    if (data.success) {
      await loadArtworks();
      await loadCategories();
      if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
    } else {
      alert(data.message || 'Failed to delete artwork.');
    }
  }
}

async function toggleArtworkVisibility(id) {
  const res = await adminFetch(`/api/artworks/${id}/visibility`, { method: 'PATCH' });
  if (res) {
    await loadArtworks();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
  }
}

async function updateArtworkOrder(id, newOrder) {
  const res = await adminFetch('/api/artworks/reorder', {
    method: 'POST',
    body: JSON.stringify({ orders: [{ id, order: parseInt(newOrder, 10) }] })
  });
  if (res) {
    await loadArtworks();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
  }
}

// Category Folder Manager
function openCategoryManagerModal() {
  if (categoryModal) categoryModal.show();
}

function renderCategoryTable(categories) {
  const tbody = document.getElementById('categoryTableBody');
  if (!tbody) return;

  tbody.innerHTML = categories.map(c => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td class="small text-muted">${c.slug}</td>
      <td class="text-center">${c.artworks_count || 0}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-danger rounded-0 px-2" onclick="deleteCategory(${c.id}, '${escapeHtml(c.name)}')">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

function initCategoryForm() {
  const form = document.getElementById('newCategoryForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.category_name.value.trim();
    const desc = form.category_desc.value.trim();

    if (!name) return;

    const res = await adminFetch('/api/artworks/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description: desc })
    });
    const data = await res.json();
    if (data.success) {
      form.reset();
      await loadCategories();
      if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
    } else {
      alert(data.message || 'Failed to create category.');
    }
  });
}

async function deleteCategory(id, name) {
  if (!confirm(`Delete folder/category "${name}"? Artworks assigned to this folder will become unassigned.`)) {
    return;
  }
  const res = await adminFetch(`/api/artworks/categories/${id}`, { method: 'DELETE' });
  if (res) {
    await loadCategories();
    await loadArtworks();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('artworks');
  }
}

// Filtering
function initFilters() {
  const catSelect = document.getElementById('adminFilterCategory');
  const searchInput = document.getElementById('adminArtworkSearch');

  const filterHandler = () => {
    const catVal = catSelect ? catSelect.value : 'all';
    const term = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = artworksList.filter(art => {
      const matchCat = catVal === 'all' || art.category_id == catVal;
      const matchSearch = !term ||
        art.title.toLowerCase().includes(term) ||
        art.medium.toLowerCase().includes(term) ||
        art.year.toString().includes(term);
      return matchCat && matchSearch;
    });

    renderArtworksTable(filtered);
  };

  if (catSelect) catSelect.addEventListener('change', filterHandler);
  if (searchInput) searchInput.addEventListener('input', filterHandler);
}

function previewImage(url, title) {
  window.open(url, '_blank');
}

function escapeHtml(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

