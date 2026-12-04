// ====================================================================
// OM THADKAR ADMIN - MAIN DASHBOARD SCRIPT
// ====================================================================

document.addEventListener('DOMContentLoaded', async () => {
  const path = window.location.pathname;
  if (path === '/admin' || path === '/admin/' || path === '/admin/index.html' || path === '/admin/pages/index.html') {
    await loadDashboardStats();
  }
});

async function loadDashboardStats() {
  const res = await adminFetch('/api/settings/dashboard-stats');
  if (!res) return;

  const data = await res.json();
  if (!data.success) return;

  const { stats, recentEnquiries, categoryCounts } = data;

  // Stat Counters
  const artCountEl = document.getElementById('statTotalArtworks');
  const exhCountEl = document.getElementById('statTotalExhibitions');
  const enqCountEl = document.getElementById('statTotalEnquiries');
  const unreadCountEl = document.getElementById('statUnreadEnquiries');

  if (artCountEl) artCountEl.textContent = stats.totalArtworks;
  if (exhCountEl) exhCountEl.textContent = stats.totalExhibitions;
  if (enqCountEl) enqCountEl.textContent = stats.totalEnquiries;
  if (unreadCountEl) {
    unreadCountEl.textContent = stats.unreadEnquiries;
    if (stats.unreadEnquiries > 0) {
      unreadCountEl.classList.add('text-danger');
      unreadCountEl.classList.remove('text-dark');
    } else {
      unreadCountEl.classList.remove('text-danger');
      unreadCountEl.classList.add('text-dark');
    }
  }

  // Recent Enquiries Table
  const tableBody = document.getElementById('recentEnquiriesTableBody');
  if (tableBody) {
    if (!recentEnquiries || recentEnquiries.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted small">No recent collector enquiries.</td></tr>';
    } else {
      tableBody.innerHTML = recentEnquiries.map(enq => `
        <tr>
          <td>
            <div class="fw-semibold text-dark">${enq.name}</div>
            <div class="text-muted small" style="font-size: 0.78rem;">${enq.email}</div>
          </td>
          <td>
            <div class="text-dark small fw-medium">${enq.subject || 'General Inquiry'}</div>
            ${enq.artwork_title ? `<span class="badge bg-light text-dark border mt-1" style="font-size: 0.68rem; font-weight: 500;">Art: ${enq.artwork_title}</span>` : ''}
          </td>
          <td class="small text-muted" style="white-space: nowrap; font-size: 0.8rem;">
            ${new Date(enq.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
          </td>
          <td>
            <span class="status-pill ${enq.is_read ? 'read' : 'unread'}">
              ${enq.is_read ? 'Read' : 'New'}
            </span>
          </td>
          <td class="text-end" style="white-space: nowrap;">
            <button class="btn-table-action primary" onclick="viewEnquiryDetail(${enq.id})">
              View
            </button>
            <button class="btn-table-action secondary ms-1" onclick="toggleReadStatus(${enq.id}, ${enq.is_read ? 0 : 1})">
              ${enq.is_read ? 'Mark Unread' : 'Mark Read'}
            </button>
          </td>
        </tr>
      `).join('');
    }
  }

  // Category Breakdown
  const catList = document.getElementById('categoryBreakdownList');
  if (catList && categoryCounts) {
    catList.innerHTML = categoryCounts.map(c => `
      <div class="col-6 col-md-4 col-xl">
        <a href="/admin/gallery" class="category-tile text-decoration-none d-block">
          <div class="category-tile-name">${c.name}</div>
          <div class="category-tile-count">${c.count} artworks</div>
        </a>
      </div>
    `).join('');
  }
}

async function toggleReadStatus(id, newStatus) {
  const res = await adminFetch(`/api/contact/${id}/read`, {
    method: 'PATCH',
    body: JSON.stringify({ is_read: newStatus })
  });
  if (res) {
    await loadDashboardStats();
  }
}

async function viewEnquiryDetail(id) {
  const res = await adminFetch(`/api/contact/${id}`);
  if (!res) return;
  const data = await res.json();
  if (data.success && data.message) {
    const m = data.message;
    alert(`ENQUIRY DETAILS\n\nFrom: ${m.name} (${m.email})\nPhone: ${m.phone || 'N/A'}\nSubject: ${m.subject || 'N/A'}\nDate: ${new Date(m.created_at).toLocaleString()}\n\nMessage:\n${m.message}`);
    // Auto mark as read
    if (!m.is_read) {
      await toggleReadStatus(id, 1);
    }
  }
}

// ====================================================================
// CROSS-TAB LIVE SYNCHRONIZATION BROADCASTER
// Immediately notifies open main website tabs when changes are made
// ====================================================================
function broadcastAdminChange(type, details = {}) {
  try {
    if ('BroadcastChannel' in window) {
      const bc = new BroadcastChannel('om_thadkar_live_updates');
      bc.postMessage({ type, details, timestamp: Date.now() });
      setTimeout(() => bc.close(), 200);
    }
  } catch (e) {}

  try {
    localStorage.setItem('om_thadkar_last_change', JSON.stringify({ type, details, timestamp: Date.now() }));
  } catch (e) {}
}

