// Popup script for HocusFocus extension
let currentSettings = {
  password: '',
  enabled: true
};

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  setupEventListeners();
  updateStatus();
});

// Load current settings
function loadSettings() {
  chrome.storage.sync.get(['focuslock_password', 'focuslock_enabled'], (result) => {
    currentSettings.password = result.focuslock_password || '1111';
    currentSettings.enabled = result.focuslock_enabled !== false;
    
    document.getElementById('password').value = currentSettings.password;
    updateToggle(currentSettings.enabled);
  });
}

// Setup event listeners
function setupEventListeners() {
  // Save button
  document.getElementById('saveButton').addEventListener('click', saveSettings);
  
  // Toggle switch
  document.getElementById('enableToggle').addEventListener('click', () => {
    currentSettings.enabled = !currentSettings.enabled;
    updateToggle(currentSettings.enabled);
  });
  
  // Password input
  document.getElementById('password').addEventListener('input', (e) => {
    currentSettings.password = e.target.value;
  });
}

// Update toggle switch appearance
function updateToggle(enabled) {
  const toggle = document.getElementById('enableToggle');
  if (enabled) {
    toggle.classList.add('active');
  } else {
    toggle.classList.remove('active');
  }
}

// Save settings
function saveSettings() {
  const saveButton = document.getElementById('saveButton');
  const message = document.getElementById('message');
  
  // Disable save button
  saveButton.disabled = true;
  saveButton.textContent = 'Saving...';
  
  chrome.storage.sync.set({
    focuslock_password: currentSettings.password,
    focuslock_enabled: currentSettings.enabled
  }, () => {
    // Re-enable save button
    saveButton.disabled = false;
    saveButton.textContent = 'Save Settings';
    
    // Show success message
    showMessage('Settings saved successfully!', 'success');
    
    // Notify current tab if it's YouTube
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('youtube.com')) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'updateSettings',
          password: currentSettings.password,
          enabled: currentSettings.enabled
        });
      }
    });
  });
}

// Show message
function showMessage(text, type) {
  const message = document.getElementById('message');
  message.textContent = text;
  message.className = `message ${type}`;
  
  setTimeout(() => {
    message.className = 'message';
  }, 3000);
}

// Update extension status
function updateStatus() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const statusElement = document.getElementById('extensionStatus');
    const siteElement = document.getElementById('currentSite');
    
    if (tabs[0]) {
      const url = tabs[0].url;
      
      if (url.includes('youtube.com')) {
        siteElement.textContent = 'YouTube';
        siteElement.className = 'status-value active';
        
        // Check if content script is loaded and active
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, (response) => {
          if (chrome.runtime.lastError) {
            statusElement.textContent = 'Not Active';
            statusElement.className = 'status-value inactive';
          } else if (response && response.isLocked) {
            statusElement.textContent = 'Locked';
            statusElement.className = 'status-value active';
          } else {
            statusElement.textContent = 'Active';
            statusElement.className = 'status-value active';
          }
        });
      } else {
        siteElement.textContent = new URL(url).hostname;
        siteElement.className = 'status-value';
        
        statusElement.textContent = 'Ready';
        statusElement.className = 'status-value active';
      }
    }
  });
}