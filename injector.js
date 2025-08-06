// Injects the popup into the page
(function() {
  if (document.getElementById('canvas-module-popup')) return; // Avoid duplicate

  const iframe = document.createElement('iframe');
  iframe.src = chrome.runtime.getURL('popup.html');
  iframe.id = 'canvas-module-popup';
  iframe.style.position = 'fixed';
  iframe.style.bottom = '20px';
  iframe.style.right = '20px';
  iframe.style.width = '350px';
  iframe.style.height = '400px';
  iframe.style.zIndex = '999999';
  iframe.style.border = 'none';
  iframe.style.borderRadius = '8px';
  iframe.style.boxShadow = '0 2px 12px rgba(0,0,0,0.3)';
  iframe.style.background = 'white';

  document.body.appendChild(iframe);

  // Click outside to close
  function handleClick(event) {
    if (!iframe.contains(event.target)) {
      iframe.remove();
      document.removeEventListener('mousedown', handleClick);
    }
  }
  setTimeout(() => {
    document.addEventListener('mousedown', handleClick);
  }, 100);
})();