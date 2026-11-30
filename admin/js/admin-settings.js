// ====================================================================
// OM THADKAR ADMIN - WEBSITE SETTINGS MANAGER
// Manages artist bio, hero image upload, logo upload, contacts & links
// ====================================================================

document.addEventListener('DOMContentLoaded', async () => {
  await loadAllSettings();
  initSettingsForm();
  initHeroUploadForm();
  initLogoUploadForm();
});

async function loadAllSettings() {
  const res = await adminFetch('/api/settings/all');
  if (!res) return;

  const data = await res.json();
  if (!data.success || !data.settings) return;

  const settingsMap = {};
  data.settings.forEach(s => {
    settingsMap[s.setting_key] = s.setting_value;
  });

  // Populate form fields
  for (const [key, val] of Object.entries(settingsMap)) {
    const input = document.getElementById(`setting_${key}`);
    if (input) {
      input.value = val;
    }
  }

  // Previews
  if (settingsMap.hero_image) {
    const heroPreview = document.getElementById('heroImageCurrentPreview');
    if (heroPreview) heroPreview.src = settingsMap.hero_image;
  }

  if (settingsMap.website_logo) {
    const logoPreview = document.getElementById('logoImageCurrentPreview');
    if (logoPreview) logoPreview.src = settingsMap.website_logo;
  }
}

function initSettingsForm() {
  const form = document.getElementById('websiteSettingsForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const alertBox = document.getElementById('settingsAlert');

    if (alertBox) alertBox.classList.add('d-none');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Updating...';
    }

    const payload = {};
    const inputs = form.querySelectorAll('[data-setting-key]');
    inputs.forEach(inp => {
      const key = inp.getAttribute('data-setting-key');
      payload[key] = inp.value;
    });

    try {
      const res = await adminFetch('/api/settings/update', {
        method: 'POST',
        body: JSON.stringify({ settings: payload })
      });
      const data = await res.json();

      if (alertBox) {
        alertBox.className = data.success ? 'alert alert-dark' : 'alert alert-danger';
        alertBox.textContent = data.message || (data.success ? 'Settings updated successfully!' : 'Failed to update.');
        alertBox.classList.remove('d-none');
      }

      if (data.success && typeof broadcastAdminChange === 'function') {
        broadcastAdminChange('settings');
      }
    } catch (err) {
      if (alertBox) {
        alertBox.className = 'alert alert-danger';
        alertBox.textContent = 'Server error updating settings.';
        alertBox.classList.remove('d-none');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk me-2"></i> Save Website Settings';
      }
    }
  });
}

function initHeroUploadForm() {
  const form = document.getElementById('heroUploadForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fileInput = document.getElementById('heroImageFileInput');
    if (!fileInput || !fileInput.files[0]) {
      alert('Please select an image file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('hero', fileInput.files[0]);

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Uploading...';
    }

    try {
      const res = await adminFetch('/api/settings/upload-hero', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        const preview = document.getElementById('heroImageCurrentPreview');
        if (preview) preview.src = data.imageUrl;
        alert('Hero artwork image updated successfully!');
        form.reset();
        if (typeof broadcastAdminChange === 'function') broadcastAdminChange('settings');
      } else {
        alert(data.message || 'Failed to upload hero image.');
      }
    } catch (err) {
      alert('Server error uploading hero image.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Upload New Hero';
      }
    }
  });
}

function initLogoUploadForm() {
  const form = document.getElementById('logoUploadForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fileInput = document.getElementById('logoFileInput');
    if (!fileInput || !fileInput.files[0]) {
      alert('Please select a logo image file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('logo', fileInput.files[0]);

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Uploading...';
    }

    try {
      const res = await adminFetch('/api/settings/upload-logo', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        const preview = document.getElementById('logoImageCurrentPreview');
        if (preview) preview.src = data.logoUrl;
        alert('Official website logo updated successfully!');
        form.reset();
        if (typeof broadcastAdminChange === 'function') broadcastAdminChange('settings');
      } else {
        alert(data.message || 'Failed to upload logo.');
      }
    } catch (err) {
      alert('Server error uploading logo.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Upload New Logo';
      }
    }
  });
}

