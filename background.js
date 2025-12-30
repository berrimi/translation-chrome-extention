// backgound.js
// Track auto-detect state
let autoDetectEnabled = false;

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Listen for messages from the side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'enableAutoDetect') {
    autoDetectEnabled = true;
    console.log('Auto-detect enabled');
  } else if (request.action === 'disableAutoDetect') {
    autoDetectEnabled = false;
    console.log('Auto-detect disabled');
  } else if (request.action === 'textSelected' && autoDetectEnabled) {
    // Forward the selected text to the side panel
    chrome.runtime.sendMessage({
      action: 'selectedText',
      text: request.text
    }).catch(err => console.log('Side panel not open'));
  }
});

// Listen for text selection on web pages
chrome.runtime.onInstalled.addListener(() => {
  // Inject content script into all tabs
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      if (tab.url && !tab.url.startsWith('chrome://')) {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        }).catch(err => console.log('Could not inject script:', err));
      }
    });
  });
});
