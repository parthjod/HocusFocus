// Background script for HocusFocus extension
let isExtensionEnabled = true;

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('HocusFocus extension installed');
  
  // Set default password
  chrome.storage.sync.get(['focuslock_password'], (result) => {
    if (!result.focuslock_password) {
      chrome.storage.sync.set({ focuslock_password: '1111' });
    }
  });
  
  chrome.storage.sync.get(['focuslock_enabled'], (result) => {
    if (result.focuslock_enabled === undefined) {
      chrome.storage.sync.set({ focuslock_enabled: true });
    }
  });
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    if (changes.focuslock_enabled) {
      isExtensionEnabled = changes.focuslock_enabled.newValue;
    }
  }
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStatus') {
    chrome.storage.sync.get(['focuslock_enabled', 'focuslock_password'], (result) => {
      sendResponse({
        enabled: result.focuslock_enabled !== false,
        password: result.focuslock_password || 'focus123'
      });
    });
    return true;
  }
  
  if (request.action === 'updateSettings') {
    chrome.storage.sync.set({
      focuslock_password: request.password,
      focuslock_enabled: request.enabled
    }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

// Handle tab updates to detect YouTube navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('youtube.com')) {
    // Check if extension is enabled
    chrome.storage.sync.get(['focuslock_enabled'], (result) => {
      if (result.focuslock_enabled !== false) {
        console.log('HocusFocus: YouTube tab detected, content script should be active');
      }
    });
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  if (tab.url && tab.url.includes('youtube.com')) {
    // Send message to content script to toggle lock
    chrome.tabs.sendMessage(tab.id, { action: 'toggleLock' }, (response) => {
      if (chrome.runtime.lastError) {
        console.log('Error communicating with content script:', chrome.runtime.lastError);
      }
    });
  } else {
    // Open popup on non-YouTube pages
    chrome.action.openPopup();
  }
});