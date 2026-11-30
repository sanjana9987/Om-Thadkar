// ====================================================================
// OM THADKAR ADMIN - EXHIBITIONS MANAGEMENT
// ====================================================================

let exhibitionsList = [];
let exhibitionCategories = [];
let exhibitionModal = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (window.bootstrap) {
    const modalEl = document.getElementById('exhibitionFormModal');
    if (modalEl) exhibitionModal = new bootstrap.Modal(modalEl);
  }

  await loadExhibitionCategories();
  await loadExhibitions();
  initExhibitionForm();
  initSearch();
});

async function loadExhibitionCategories() {
  const res = await adminFetch('/api/exhibitions/categories');
  if (!res) return;
  const data = await res.json();
  if (data.success && data.categories) {
    exhibitionCategories = data.categories;
    const catSelect = document.getElementById('exhCategoryInput');
    if (catSelect) {
      catSelect.innerHTML = '<option value="">-- Select Category --</option>';
      exhibitionCategories.forEach(c => {
        catSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
      });
    }
  }
}

async function loadExhibitions() {
  const tbody = document.getElementById('exhibitionsTableBody');
  if (!tbody) return;

  tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4"><div class="spinner-border spinner-border-sm text-dark"></div> Loading exhibition archive...</td></tr>';

  const res = await adminFetch('/api/exhibitions?includeHidden=true');
  if (!res) return;
  const data = await res.json();
  if (data.success && data.exhibitions) {
    exhibitionsList = data.exhibitions;
    renderExhibitionsTable(exhibitionsList);
  } else {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">No exhibitions found.</td></tr>';
  }
}

function renderExhibitionsTable(list) {
  const tbody = document.getElementById('exhibitionsTableBody');
  const countBadge = document.getElementById('exhibitionCountBadge');
  if (!tbody) return;

  if (countBadge) countBadge.textContent = `${list.length} Exhibitions`;

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">No exhibitions recorded yet.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(ex => `
    <tr>
      <td style="width: 70px;">
        <img src="${ex.poster_url || '/images/hero-art.jpg'}" alt="${ex.title}" class="artwork-table-thumb" style="width:54px; height:38px;">
      </td>
      <td>
        <div class="fw-semibold text-dark">${ex.title}</div>
        <div class="text-muted small">${ex.venue}</div>
      </td>
      <td>${ex.location}</td>
      <td><strong>${ex.year}</strong></td>
      <td>
        <span class="badge bg-light text-dark border">${ex.category_name || 'Exhibition'}</span>
      </td>
      <td style="white-space: nowrap;">
        <button type="button" class="btn btn-sm ${ex.is_visible ? 'btn-outline-dark' : 'btn-outline-secondary'} rounded-0 px-2" onclick="toggleExhibitionVisibility(${ex.id})" title="Toggle Public Visibility">
          ${ex.is_visible ? '<i class="fa-solid fa-eye me-1"></i>Visible' : '<i class="fa-solid fa-eye-slash me-1"></i>Hidden'}
        </button>
        <button type="button" class="btn btn-sm ${ex.is_featured ? 'btn-dark' : 'btn-outline-secondary'} rounded-0 px-2 ms-1" onclick="toggleExhibitionFeatured(${ex.id})" title="Toggle Featured on Homepage Shows">
          ${ex.is_featured ? '<i class="fa-solid fa-star me-1 text-warning"></i>Featured' : '<i class="fa-regular fa-star me-1"></i>Standard'}
        </button>
      </td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-dark rounded-0 px-2" onclick="editExhibition(${ex.id})">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger rounded-0 px-2 ms-1" onclick="deleteExhibition(${ex.id}, '${escapeHtml(ex.title)}')">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

function initExhibitionForm() {
  const form = document.getElementById('exhibitionForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('exhIdInput').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('exhFormAlert');

    if (alertBox) alertBox.classList.add('d-none');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';
    }

    const formData = new FormData(form);
    const isFeaturedChecked = document.getElementById('exhFeaturedInput').checked;
    const isVisibleChecked = document.getElementById('exhVisibleInput').checked;
    formData.set('is_featured', isFeaturedChecked ? '1' : '0');
    formData.set('is_visible', isVisibleChecked ? '1' : '0');
    const url = id ? `/api/exhibitions/${id}` : '/api/exhibitions';
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await adminFetch(url, { method, body: formData });
      const data = await res.json();
      if (data.success) {
        if (exhibitionModal) exhibitionModal.hide();
        form.reset();
        await loadExhibitions();
        if (typeof broadcastAdminChange === 'function') broadcastAdminChange('exhibitions');
      } else {
        if (alertBox) {
          alertBox.className = 'alert alert-danger';
          alertBox.textContent = data.message || 'Failed to save exhibition.';
          alertBox.classList.remove('d-none');
        }
      }
    } catch (err) {
      if (alertBox) {
        alertBox.className = 'alert alert-danger';
        alertBox.textContent = 'Server error saving exhibition.';
        alertBox.classList.remove('d-none');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Save Exhibition';
      }
    }
  });
}

function openAddExhibitionModal() {
  const form = document.getElementById('exhibitionForm');
  if (form) form.reset();
  document.getElementById('exhIdInput').value = '';
  document.getElementById('exhModalTitle').textContent = 'Add New Exhibition';
  document.getElementById('currentExhPosterPreview').innerHTML = '';
  if (exhibitionModal) exhibitionModal.show();
}

async function editExhibition(id) {
  const res = await adminFetch(`/api/exhibitions/${id}`);
  if (!res) return;
  const data = await res.json();
  if (!data.success || !data.exhibition) return;

  const ex = data.exhibition;
  document.getElementById('exhIdInput').value = ex.id;
  document.getElementById('exhTitleInput').value = ex.title;
  document.getElementById('exhVenueInput').value = ex.venue;
  document.getElementById('exhLocationInput').value = ex.location;
  document.getElementById('exhEventDateInput').value = ex.event_date;
  document.getElementById('exhYearInput').value = ex.year;
  document.getElementById('exhCategoryInput').value = ex.category_id || '';
  document.getElementById('exhDescInput').value = ex.description || '';
  document.getElementById('exhFeaturedInput').checked = !!ex.is_featured;
  document.getElementById('exhVisibleInput').checked = !!ex.is_visible;

  const previewBox = document.getElementById('currentExhPosterPreview');
  if (previewBox && ex.poster_url) {
    previewBox.innerHTML = `
      <div class="mt-2 text-start">
        <label class="small text-muted d-block mb-1">Current Poster Visual:</label>
        <img src="${ex.poster_url}" alt="${ex.title}" style="height: 60px; border: 1px solid #ddd;">
      </div>
    `;
  }

  document.getElementById('exhModalTitle').textContent = `Edit Exhibition: ${ex.title}`;
  if (exhibitionModal) exhibitionModal.show();
}

async function deleteExhibition(id, title) {
  if (!confirm(`Delete exhibition "${title}"?`)) return;

  const res = await adminFetch(`/api/exhibitions/${id}`, { method: 'DELETE' });
  if (res) {
    await loadExhibitions();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('exhibitions');
  }
}

async function toggleExhibitionVisibility(id) {
  const res = await adminFetch(`/api/exhibitions/${id}/visibility`, { method: 'PATCH' });
  if (res) {
    await loadExhibitions();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('exhibitions');
  }
}

async function toggleExhibitionFeatured(id) {
  const res = await adminFetch(`/api/exhibitions/${id}/featured`, { method: 'PATCH' });
  if (res) {
    await loadExhibitions();
    if (typeof broadcastAdminChange === 'function') broadcastAdminChange('exhibitions');
  }
}

function initSearch() {
  const input = document.getElementById('adminExhibitionSearch');
  if (!input) return;
  input.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    const filtered = exhibitionsList.filter(ex =>
      ex.title.toLowerCase().includes(term) ||
      ex.venue.toLowerCase().includes(term) ||
      ex.location.toLowerCase().includes(term) ||
      ex.year.toLowerCase().includes(term)
    );
    renderExhibitionsTable(filtered);
  });
}

function escapeHtml(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

