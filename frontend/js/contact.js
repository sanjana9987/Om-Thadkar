// ====================================================================
// OM THADKAR CONTACT PAGE SCRIPT
// Handles URL query pre-fills (for artwork inquiries)
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const artworkTitle = urlParams.get('artwork_title');
  const artworkId = urlParams.get('artwork_id');
  const customSubject = urlParams.get('subject');

  const subjectInput = document.getElementById('contactSubject');
  const artworkIdInput = document.getElementById('contactArtworkId');
  const messageInput = document.getElementById('contactMessage');

  if (artworkTitle && subjectInput) {
    subjectInput.value = `Acquisition Inquiry: ${artworkTitle}`;
    if (messageInput && !messageInput.value) {
      messageInput.value = `Hello Om Thadkar,\n\nI am interested in acquiring or learning more about the original artwork "${artworkTitle}". Could you please provide details regarding pricing, framing options, and availability?`;
    }
  } else if (customSubject && subjectInput) {
    subjectInput.value = customSubject;
  }

  if (artworkId && artworkIdInput) {
    artworkIdInput.value = artworkId;
  }
});

