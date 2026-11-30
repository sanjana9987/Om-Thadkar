// ====================================================================
// OM THADKAR ADMIN - ENQUIRIES / CONTACT MANAGEMENT
// Instant UI Updates & Smooth Live Refresh
// ====================================================================

let enquiriesList = [];
let currentFilter = 'all';
let currentSearch = '';
let enquiryModal = null;
let totalCount = 0;
let unreadCount = 0;

document.addEventListener('DOMContentLoaded', async () => {
  if (window.bootstrap) {
    const modalEl = document.getElementById('enquiryDetailModal');
    if (modalEl) enquiryModal = new bootstrap.Modal(modalEl);
  }

  initEnquiryFilters();
  await loadEnquiries(true);
});

// Load enquiries from server
async function loadEnquiries(showSpinner = false) {
  const tbody = document.getElementById('enquiriesTableBody');
  if (!tbody) return;

  if (showSpinner) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4"><div class="spinner-border spinner-border-sm text-dark"></div> Loading enquiries...</td></tr>';
  }

  let url = '/api/contact';
  if (currentFilter !== 'all') {
    url += `?status=${currentFilter}`;
  }

  try {
    const res = await adminFetch(url);
    if (!res) return;
    const data = await res.json();
    if (data.success && data.messages) {
      enquiriesList = data.messages;
      totalCount = data.total ?? enquiriesList.length;
      unreadCount = data.unread ?? enquiriesList.filter(m => !m.is_read).length;
      updateCountBadge();
      applyFiltersAndRender();
    }
  } catch (err) {
    console.error('Failed to load enquiries:', err);
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-danger">Failed to load enquiries. Please try again.</td></tr>';
  }
}

// Update Top Badge
function updateCountBadge() {
  const countBadge = document.getElementById('enquiriesCountBadge');
  if (countBadge) {
    countBadge.textContent = `${totalCount} Total (${unreadCount} Unread)`;
  }
}

// Filter and render list
function applyFiltersAndRender() {
  let list = enquiriesList;

  if (currentSearch) {
    const term = currentSearch.toLowerCase();
    list = list.filter(m =>
      (m.name && m.name.toLowerCase().includes(term)) ||
      (m.email && m.email.toLowerCase().includes(term)) ||
      (m.phone && m.phone.toLowerCase().includes(term)) ||
      (m.subject && m.subject.toLowerCase().includes(term)) ||
      (m.message && m.message.toLowerCase().includes(term)) ||
      (m.artwork_title && m.artwork_title.toLowerCase().includes(term))
    );
  }

  renderEnquiriesTable(list);
}

// Render Table Rows
function renderEnquiriesTable(list) {
  const tbody = document.getElementById('enquiriesTableBody');
  if (!tbody) return;

  if (!list || list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">No messages found in this view.</td></tr>';
    return;
  }

  tbody.innerHTML = list.map(m => `
    <tr id="enquiry-row-${m.id}" class="${m.is_read ? 'enquiry-row-read' : 'enquiry-row-unread table-light fw-medium'}">
      <td>
        <div class="text-dark fw-semibold">${escapeHtml(m.name || 'Anonymous')}</div>
        <div class="text-muted small">${escapeHtml(m.email || '')}</div>
        ${m.phone ? `<div class="small text-secondary mt-1"><i class="fa-solid fa-phone fa-xs me-1"></i>${escapeHtml(m.phone)}</div>` : ''}
      </td>
      <td>
        <div class="text-dark small fw-medium">${escapeHtml(m.subject || 'General Enquiry')}</div>
        ${m.artwork_title ? `<span class="badge bg-light text-dark border mt-1" style="font-size:0.7rem; font-weight:500;">Art: ${escapeHtml(m.artwork_title)}</span>` : ''}
      </td>
      <td>
        <div class="small text-muted" style="max-width: 320px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(m.message || '')}">
          ${escapeHtml(m.message || '')}
        </div>
      </td>
      <td class="small text-muted" style="white-space: nowrap;">
        ${new Date(m.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
      </td>
      <td style="white-space: nowrap;">
        <span id="enquiry-badge-${m.id}" class="badge ${m.is_read ? 'bg-secondary' : 'bg-dark'}">
          ${m.is_read ? 'Read' : 'New'}
        </span>
      </td>
      <td class="text-end" style="white-space: nowrap;">
        <div class="enquiry-actions-wrap">
          <button type="button" class="btn-enquiry-action btn-enquiry-view" onclick="openEnquiryModal(${m.id})">
            View
          </button>
          <button type="button" id="enquiry-btn-toggle-${m.id}" class="btn-enquiry-action btn-enquiry-toggle ${m.is_read ? 'mark-unread' : 'mark-read'}" onclick="toggleRead(${m.id}, ${m.is_read ? 0 : 1})">
            ${m.is_read ? 'Mark Unread' : 'Mark Read'}
          </button>
          <button type="button" class="btn-enquiry-delete" title="Delete Message" onclick="deleteEnquiry(${m.id}, '${escapeHtml(m.name)}')">
            <i class="fa-regular fa-trash-can"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Check if table is empty after instant row removal
function checkIfTableEmpty() {
  const tbody = document.getElementById('enquiriesTableBody');
  if (!tbody) return;
  const rows = tbody.querySelectorAll('tr[id^="enquiry-row-"]');
  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">No messages found in this view.</td></tr>';
  }
}

// Instant toggle read status without full-page refresh
async function toggleRead(id, newStatus) {
  const targetId = parseInt(id, 10);
  const row = document.getElementById(`enquiry-row-${targetId}`);
  const msg = enquiriesList.find(m => m.id === targetId);

  const prevStatus = msg ? msg.is_read : (newStatus ? 0 : 1);
  if (msg) msg.is_read = newStatus;

  // 1. Instant Unread Counter Update
  if (newStatus === 1 && prevStatus === 0) {
    unreadCount = Math.max(0, unreadCount - 1);
  } else if (newStatus === 0 && prevStatus === 1) {
    unreadCount = unreadCount + 1;
  }
  updateCountBadge();

  // 2. Instant UI / Filter Response
  if (currentFilter === 'unread' && newStatus === 1) {
    // In Unread view: item is now read -> remove smoothly from view
    if (row) {
      row.classList.add('enquiry-row-animating');
      setTimeout(() => {
        row.remove();
        checkIfTableEmpty();
      }, 250);
    }
  } else if (currentFilter === 'read' && newStatus === 0) {
    // In Read Archive view: item is now unread -> remove smoothly from view
    if (row) {
      row.classList.add('enquiry-row-animating');
      setTimeout(() => {
        row.remove();
        checkIfTableEmpty();
      }, 250);
    }
  } else {
    // In All Messages view (or matching filter): update row classes, badge, and toggle button
    if (row) {
      row.className = newStatus ? 'enquiry-row-read' : 'enquiry-row-unread table-light fw-medium';

      const badge = document.getElementById(`enquiry-badge-${targetId}`);
      if (badge) {
        badge.className = `badge ${newStatus ? 'bg-secondary' : 'bg-dark'}`;
        badge.textContent = newStatus ? 'Read' : 'New';
      }

      const toggleBtn = document.getElementById(`enquiry-btn-toggle-${targetId}`);
      if (toggleBtn) {
        toggleBtn.className = `btn-enquiry-action btn-enquiry-toggle ${newStatus ? 'mark-unread' : 'mark-read'}`;
        toggleBtn.textContent = newStatus ? 'Mark Unread' : 'Mark Read';
        toggleBtn.setAttribute('onclick', `toggleRead(${targetId}, ${newStatus ? 0 : 1})`);
      }
    }
  }

  // 3. Background Network Sync (No full table reload)
  try {
    const res = await adminFetch(`/api/contact/${targetId}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ is_read: newStatus })
    });

    if (res) {
      const data = await res.json();
      if (data.success) {
        if (typeof data.unread !== 'undefined') unreadCount = data.unread;
        if (typeof data.total !== 'undefined') totalCount = data.total;
        updateCountBadge();
      }
    } else {
      throw new Error('Server returned empty response');
    }
  } catch (err) {
    console.error('Error updating read status:', err);
    // Revert state on error
    if (msg) msg.is_read = prevStatus;
    await loadEnquiries(false);
    alert('Failed to update enquiry status. Please try again.');
  }
}

// View Enquiry Modal with auto-read
async function openEnquiryModal(id) {
  const targetId = parseInt(id, 10);
  try {
    const res = await adminFetch(`/api/contact/${targetId}`);
    if (!res) return;
    const data = await res.json();
    if (data.success && data.message) {
      const m = data.message;
      document.getElementById('modalEnqName').textContent = m.name || 'Anonymous';
      document.getElementById('modalEnqEmail').textContent = m.email || '';
      document.getElementById('modalEnqEmail').href = `mailto:${m.email || ''}`;
      document.getElementById('modalEnqPhone').textContent = m.phone || 'Not provided';
      if (m.phone) {
        document.getElementById('modalEnqPhone').href = `tel:${m.phone}`;
      } else {
        document.getElementById('modalEnqPhone').removeAttribute('href');
      }
      document.getElementById('modalEnqDate').textContent = new Date(m.created_at).toLocaleString();
      document.getElementById('modalEnqSubject').textContent = m.subject || 'General Inquiry';
      document.getElementById('modalEnqText').textContent = m.message || '';

      const artBox = document.getElementById('modalEnqArtworkInfo');
      if (m.artwork_title) {
        artBox.innerHTML = `
          <div class="p-2 border bg-light d-flex align-items-center gap-3">
            ${m.artwork_image ? `<img src="${m.artwork_image}" style="width:48px; height:48px; object-fit:cover;">` : ''}
            <div>
              <div class="fw-semibold text-dark">${escapeHtml(m.artwork_title)}</div>
              <div class="text-muted small">Inquiry linked to artwork ID: ${m.artwork_id}</div>
            </div>
          </div>
        `;
        artBox.classList.remove('d-none');
      } else {
        artBox.classList.add('d-none');
      }

      // Auto-mark as read smoothly if unread
      if (!m.is_read) {
        toggleRead(targetId, 1);
      }

      if (enquiryModal) enquiryModal.show();
    }
  } catch (err) {
    console.error('Error opening enquiry detail:', err);
  }
}

// Delete Enquiry with instant row removal
async function deleteEnquiry(id, name) {
  const targetId = parseInt(id, 10);
  if (!confirm(`Are you sure you want to delete message from ${name}?`)) return;

  const row = document.getElementById(`enquiry-row-${targetId}`);
  const msg = enquiriesList.find(m => m.id === targetId);

  // Instant DOM Removal
  if (row) {
    row.classList.add('enquiry-row-animating');
    setTimeout(() => {
      row.remove();
      checkIfTableEmpty();
    }, 250);
  }

  // Instant in-memory removal
  enquiriesList = enquiriesList.filter(m => m.id !== targetId);
  totalCount = Math.max(0, totalCount - 1);
  if (msg && !msg.is_read) {
    unreadCount = Math.max(0, unreadCount - 1);
  }
  updateCountBadge();

  try {
    const res = await adminFetch(`/api/contact/${targetId}`, { method: 'DELETE' });
    if (res) {
      const data = await res.json();
      if (data.success) {
        if (typeof data.unread !== 'undefined') unreadCount = data.unread;
        if (typeof data.total !== 'undefined') totalCount = data.total;
        updateCountBadge();
      }
    }
  } catch (err) {
    console.error('Error deleting enquiry:', err);
    await loadEnquiries(false);
    alert('Failed to delete enquiry. Please try again.');
  }
}

// Filter Tabs & Search Event Handlers
function initEnquiryFilters() {
  document.querySelectorAll('[data-enquiry-filter]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const targetBtn = e.target.closest('[data-enquiry-filter]');
      if (!targetBtn) return;
      document.querySelectorAll('[data-enquiry-filter]').forEach(b => b.classList.remove('active'));
      targetBtn.classList.add('active');
      currentFilter = targetBtn.getAttribute('data-enquiry-filter');
      loadEnquiries(true);
    });
  });

  const searchInput = document.getElementById('adminEnquirySearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim();
      applyFiltersAndRender();
    });
  }
}

// Escape HTML utility
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
