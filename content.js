// content.js
// Listen for text selection
document.addEventListener('mouseup', () => {
  const selectedText = window.getSelection().toString().trim();
  if (selectedText.length > 0 && selectedText.length < 5000) {
    // Check if chrome.runtime is available
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({
        action: 'textSelected',
        text: selectedText
      }).catch(err => {
        // Silently fail - side panel might not be open
        console.log('Text selected but could not send to extension:', err.message);
      });
    }
  }
});

// Also listen for keyboard selection (Ctrl+C, Ctrl+A, etc.)
document.addEventListener('keyup', (e) => {
  // Only trigger on certain key combinations
  if (e.ctrlKey || e.metaKey || e.shiftKey) {
    const selectedText = window.getSelection().toString().trim();
    if (selectedText.length > 0 && selectedText.length < 5000) {
      // Check if chrome.runtime is available
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({
          action: 'textSelected',
          text: selectedText
        }).catch(err => {
          // Silently fail - side panel might not be open
          console.log('Text selected but could not send to extension:', err.message);
        });
      }
    }
  }
});
