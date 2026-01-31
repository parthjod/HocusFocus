// Content script for YouTube fullscreen detection
let isLocked = false;
let floatingLock = null;
let originalVideo = null;
let password = '';

// Initialize the content script
function init() {
  console.log('HocusFocus: Content script initialized');
  detectFullscreen();
  setupPasswordListener();
  setupMessageListener();
}

// Detect fullscreen changes
function detectFullscreen() {
  // Listen for fullscreen changes
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
  document.addEventListener('mozfullscreenchange', handleFullscreenChange);
  document.addEventListener('MSFullscreenChange', handleFullscreenChange);

  // Also check periodically for YouTube's custom fullscreen
  setInterval(checkYouTubeFullscreen, 500);
}

function handleFullscreenChange() {
  const isFullscreen = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement
  );

  if (isFullscreen && !isLocked) {
    // We're entering fullscreen, check if it's a YouTube video
    const videoElement = findYouTubeVideo();
    if (videoElement) {
      // Show floating lock immediately
      showFloatingLock();
    }
  } else if (!isFullscreen && isLocked) {
    // User exited fullscreen, immediately force it back (rubber-band effect)
    console.log('HocusFocus: User exited fullscreen, re-entering instantly...');
    setTimeout(forceReenterFullscreen, 0);
  }
}

// Check for YouTube's custom fullscreen (not using browser API)
function checkYouTubeFullscreen() {
  const fullscreenElement = document.querySelector('.ytp-fullscreen');
  const playerElement = document.querySelector('#movie_player');
  
  if (playerElement && fullscreenElement && !isLocked) {
    const rect = playerElement.getBoundingClientRect();
    // Check if player takes up most of the screen
    if (rect.width > window.innerWidth * 0.9 && rect.height > window.innerHeight * 0.9) {
      setTimeout(() => showFloatingLock(), 1000);
    }
  }
}

// Find the YouTube video element
function findYouTubeVideo() {
  const selectors = [
    'video.html5-main-video',
    '.html5-main-video',
    '#movie_player video',
    'video'
  ];
  
  for (const selector of selectors) {
    const video = document.querySelector(selector);
    if (video) return video;
  }
  return null;
}

// Show floating lock overlay
function showFloatingLock() {
  if (isLocked || floatingLock) return;

  // Get saved password
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get(['focuslock_password'], (result) => {
      password = result.focuslock_password || '1111';
      
      // Create floating lock
      createFloatingLock();
      isLocked = true;
      
      // Block keyboard shortcuts immediately
      blockKeyboardShortcuts();
      
      // Also override default browser behavior
      overrideFullscreenBehavior();
      
      // Start fullscreen monitoring
      startFullscreenMonitoring();
      
      // Initial force fullscreen to ensure we're locked in
      setTimeout(forceReenterFullscreen, 100);
    });
  } else {
    // Fallback for when chrome API is not available
    password = '1111';
    createFloatingLock();
    isLocked = true;
    blockKeyboardShortcuts();
    overrideFullscreenBehavior();
    startFullscreenMonitoring();
    setTimeout(forceReenterFullscreen, 100);
  }
}

// Create the floating lock element
function createFloatingLock() {
  floatingLock = document.createElement('div');
  floatingLock.id = 'hocusfocus-lock';
  floatingLock.innerHTML = `
    <div class="hocusfocus-lock-icon">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0110 0v4"></path>
      </svg>
    </div>
  `;
  
  // Position it in bottom-right corner
  floatingLock.style.cssText = `
    position: fixed !important;
    bottom: 20px !important;
    right: 20px !important;
    width: 60px !important;
    height: 60px !important;
    background: linear-gradient(135deg, #10b981, #14b8a6) !important;
    border-radius: 16px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    z-index: 999999 !important;
    box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3) !important;
    transition: all 0.2s ease !important;
    animation: hocusfocus-slideIn 0.3s ease !important;
  `;

  floatingLock.addEventListener('mouseenter', () => {
    floatingLock.style.transform = 'scale(1.1)';
    floatingLock.style.boxShadow = '0 15px 35px rgba(16, 185, 129, 0.5)';
  });

  floatingLock.addEventListener('mouseleave', () => {
    floatingLock.style.transform = 'scale(1)';
    floatingLock.style.boxShadow = '0 10px 25px rgba(16, 185, 129, 0.3)';
  });

  floatingLock.addEventListener('click', () => {
    showPasswordDialog();
  });

  // Add CSS animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes hocusfocus-slideIn {
      from {
        transform: translateX(100px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    .hocusfocus-lock-icon svg {
      color: white !important;
      width: 24px !important;
      height: 24px !important;
    }
    
    .hocusfocus-password-overlay {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      background: rgba(0, 0, 0, 0.8) !important;
      backdrop-filter: blur(10px) !important;
      z-index: 999999 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      animation: hocusfocus-fadeIn 0.2s ease !important;
    }
    
    @keyframes hocusfocus-fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    
    .hocusfocus-password-dialog {
      background: #1e293b !important;
      border: 1px solid #475569 !important;
      border-radius: 16px !important;
      padding: 32px !important;
      max-width: 400px !important;
      width: 90% !important;
      animation: hocusfocus-slideUp 0.3s ease !important;
    }
    
    @keyframes hocusfocus-slideUp {
      from {
        transform: translateY(50px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    
    .hocusfocus-password-title {
      color: white !important;
      font-size: 20px !important;
      font-weight: 600 !important;
      margin-bottom: 8px !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
    }
    
    .hocusfocus-password-description {
      color: #94a3b8 !important;
      margin-bottom: 24px !important;
    }
    
    .hocusfocus-password-input {
      width: 100% !important;
      padding: 12px 16px !important;
      background: #334155 !important;
      border: 1px solid #475569 !important;
      border-radius: 8px !important;
      color: white !important;
      font-size: 16px !important;
      margin-bottom: 16px !important;
      box-sizing: border-box !important;
    }
    
    .hocusfocus-password-input:focus {
      outline: none !important;
      border-color: #10b981 !important;
    }
    
    .hocusfocus-password-buttons {
      display: flex !important;
      gap: 12px !important;
    }
    
    .hocusfocus-password-button {
      flex: 1 !important;
      padding: 12px 24px !important;
      border-radius: 8px !important;
      border: none !important;
      font-size: 14px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: all 0.2s ease !important;
    }
    
    .hocusfocus-password-button.primary {
      background: #10b981 !important;
      color: white !important;
    }
    
    .hocusfocus-password-button.primary:hover {
      background: #059669 !important;
    }
    
    .hocusfocus-password-button.secondary {
      background: #475569 !important;
      color: white !important;
    }
    
    .hocusfocus-password-button.secondary:hover {
      background: #64748b !important;
    }
    
    .hocusfocus-error {
      color: #ef4444 !important;
      font-size: 14px !important;
      margin-bottom: 16px !important;
    }
    
    .hocusfocus-warning-box {
      background: #eab30820 !important;
      border: 1px solid #eab30850 !important;
      border-radius: 8px !important;
      padding: 12px !important;
      margin-bottom: 20px !important;
    }
    
    .hocusfocus-password-button.danger {
      background: #ef4444 !important;
      color: white !important;
    }
    
    .hocusfocus-password-button.danger:hover {
      background: #dc2626 !important;
    }
  `;
  
  document.head.appendChild(style);
  document.body.appendChild(floatingLock);
}

// Show password dialog
let passwordStage = 1; // Track which password we're asking for

function showPasswordDialog() {
  const overlay = document.createElement('div');
  overlay.className = 'hocusfocus-password-overlay';
  
  const dialog = document.createElement('div');
  dialog.className = 'hocusfocus-password-dialog';
  
  // Update dialog content based on stage
  if (passwordStage === 1) {
    dialog.innerHTML = `
      <div class="hocusfocus-password-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0110 0v4"></path>
        </svg>
        Enter Password
      </div>
      <div class="hocusfocus-password-description">
        Enter your password to begin the exit process.
      </div>
      <input type="password" class="hocusfocus-password-input" placeholder="Enter your password" autofocus>
      <div class="hocusfocus-error" style="display: none;">Incorrect password</div>
      <div class="hocusfocus-password-buttons">
        <button class="hocusfocus-password-button primary">Continue</button>
        <button class="hocusfocus-password-button secondary">Cancel</button>
      </div>
    `;
  } else if (passwordStage === 2) {
    dialog.innerHTML = `
      <div class="hocusfocus-password-title" style="color: #eab308;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        Are you sure you want to exit?
      </div>
      <div class="hocusfocus-password-description">
        You're about to leave your focused learning session. Think about why you want to exit.
      </div>
      <div class="hocusfocus-warning-box">
        <p style="color: #e2e8f0; font-size: 14px; margin: 0;">
          Remember: Building focus takes time. Every distraction breaks your momentum.
        </p>
      </div>
      <div class="hocusfocus-password-buttons">
        <button class="hocusfocus-password-button danger">Yes, Exit</button>
        <button class="hocusfocus-password-button primary">No, Stay Focused</button>
      </div>
    `;
  } else if (passwordStage === 3) {
    dialog.innerHTML = `
      <div class="hocusfocus-password-title" style="color: #ef4444;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
          <path d="M7 11V7a5 5 0 0110 0v4"></path>
        </svg>
        Final Verification
      </div>
      <div class="hocusfocus-password-description">
        Enter your password one more time to exit fullscreen.
      </div>
      <input type="password" class="hocusfocus-password-input" placeholder="Enter your password again" autofocus>
      <div class="hocusfocus-error" style="display: none;">Incorrect password</div>
      <div class="hocusfocus-password-buttons">
        <button class="hocusfocus-password-button danger">Exit Fullscreen</button>
        <button class="hocusfocus-password-button secondary">Cancel</button>
      </div>
    `;
  }
  
  overlay.appendChild(dialog);
  document.body.appendChild(overlay);
  
  const input = dialog.querySelector('.hocusfocus-password-input');
  const errorDiv = dialog.querySelector('.hocusfocus-error');
  
  const closeDialog = () => {
    passwordStage = 1; // Reset stage
    document.body.removeChild(overlay);
  };
  
  const handleStage1 = () => {
    if (input.value === password) {
      passwordStage = 2;
      document.body.removeChild(overlay);
      showPasswordDialog(); // Show confirmation
    } else {
      errorDiv.style.display = 'block';
      input.value = '';
      input.focus();
    }
  };
  
  const handleStage2 = (exitConfirmed) => {
    if (exitConfirmed) {
      passwordStage = 3;
      document.body.removeChild(overlay);
      showPasswordDialog(); // Show final password
    } else {
      closeDialog();
    }
  };
  
  const handleStage3 = () => {
    if (input.value === password) {
      exitFullscreen();
      closeDialog();
    } else {
      errorDiv.style.display = 'block';
      input.value = '';
      input.focus();
    }
  };
  
  // Add button event listeners
  if (passwordStage === 1) {
    const continueBtn = dialog.querySelector('.hocusfocus-password-button.primary');
    const cancelBtn = dialog.querySelector('.hocusfocus-password-button.secondary');
    
    continueBtn.addEventListener('click', handleStage1);
    cancelBtn.addEventListener('click', closeDialog);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleStage1();
    });
  } else if (passwordStage === 2) {
    const yesBtn = dialog.querySelector('.hocusfocus-password-button.danger');
    const noBtn = dialog.querySelector('.hocusfocus-password-button.primary');
    
    yesBtn.addEventListener('click', () => handleStage2(true));
    noBtn.addEventListener('click', () => handleStage2(false));
  } else if (passwordStage === 3) {
    const exitBtn = dialog.querySelector('.hocusfocus-password-button.danger');
    const cancelBtn = dialog.querySelector('.hocusfocus-password-button.secondary');
    
    exitBtn.addEventListener('click', handleStage3);
    cancelBtn.addEventListener('click', closeDialog);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleStage3();
    });
  }
  
  // Focus on input
  if (input) {
    setTimeout(() => input.focus(), 100);
  }
  
  // Close on overlay click
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeDialog();
    }
  });
}

// Show blocked key notification
function showBlockedKeyNotification() {
  // Remove existing notification if any
  const existing = document.getElementById('hocusfocus-blocked-notification');
  if (existing) {
    existing.remove();
  }
  
  const notification = document.createElement('div');
  notification.id = 'hocusfocus-blocked-notification';
  notification.innerHTML = `
    <div class="hocusfocus-blocked-content">
      <div class="hocusfocus-blocked-icon">🚫</div>
      <div class="hocusfocus-blocked-text">
        <div class="hocusfocus-blocked-title">Keyboard Shortcut Blocked</div>
        <div class="hocusfocus-blocked-message">Use floating lock button to exit fullscreen</div>
      </div>
    </div>
  `;
  
  notification.style.cssText = `
    position: fixed !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    z-index: 9999999 !important;
    background: rgba(30, 41, 59, 0.95) !important;
    backdrop-filter: blur(10px) !important;
    border: 1px solid #10b981 !important;
    border-radius: 12px !important;
    padding: 20px 24px !important;
    color: white !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    animation: hocusfocus-notifySlideIn 0.3s ease !important;
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes hocusfocus-notifySlideIn {
      from {
        opacity: 0;
        transform: translate(-50%, -40%);
      }
      to {
        opacity: 1;
        transform: translate(-50%, -50%);
      }
    }
    
    .hocusfocus-blocked-content {
      display: flex !important;
      align-items: center !important;
      gap: 16px !important;
    }
    
    .hocusfocus-blocked-icon {
      font-size: 24px !important;
    }
    
    .hocusfocus-blocked-title {
      font-size: 16px !important;
      font-weight: 600 !important;
      margin-bottom: 4px !important;
    }
    
    .hocusfocus-blocked-message {
      font-size: 14px !important;
      color: #94a3b8 !important;
    }
  `;
  
  document.head.appendChild(style);
  document.body.appendChild(notification);
  
  // Auto-remove after 2.5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 2500);
}

// Block keyboard shortcuts that could exit fullscreen
function blockKeyboardShortcuts() {
  const blockKeys = (e) => {
    // Block Escape key - immediate force back to fullscreen
    if (e.key === 'Escape' || e.keyCode === 27) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      e.returnValue = false;
      e.cancelBubble = true;
      
      // Immediately force back to fullscreen (rubber-band effect)
      if (isLocked) {
        // Create a user click event to trigger fullscreen
        const clickEvent = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        });
        
        setTimeout(() => {
          if (!document.fullscreenElement) {
            // Trigger a click on the document first to create user gesture
            document.documentElement.dispatchEvent(clickEvent);
            
            // Then request fullscreen
            setTimeout(() => {
              document.documentElement.requestFullscreen({
                navigationUI: "hide"
              }).catch(() => {});
            }, 10);
          }
        }, 0);
      }
      
      showBlockedKeyNotification();
      return false;
    }
    
    // Block F11 key - immediate force back to fullscreen
    if (e.key === 'F11' || e.keyCode === 122) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      e.returnValue = false;
      e.cancelBubble = true;
      
      // Immediately force back to fullscreen (rubber-band effect)
      if (isLocked) {
        // Create a user click event to trigger fullscreen
        const clickEvent = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window
        });
        
        setTimeout(() => {
          if (!document.fullscreenElement) {
            // Trigger a click on the document first to create user gesture
            document.documentElement.dispatchEvent(clickEvent);
            
            // Then request fullscreen
            setTimeout(() => {
              document.documentElement.requestFullscreen({
                navigationUI: "hide"
              }).catch(() => {});
            }, 10);
          }
        }, 0);
      }
      
      showBlockedKeyNotification();
      return false;
    }
    
    // Also block Alt+Enter and other fullscreen combos
    if (e.altKey && e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      e.returnValue = false;
      e.cancelBubble = true;
      showBlockedKeyNotification();
      return false;
    }
  };
  
  // Add multiple listeners at different capture phases
  document.addEventListener('keydown', blockKeys, true);
  document.addEventListener('keydown', blockKeys, false);
  document.addEventListener('keyup', blockKeys, true);
  document.addEventListener('keyup', blockKeys, false);
  document.addEventListener('keypress', blockKeys, true);
  document.addEventListener('keypress', blockKeys, false);
  window.addEventListener('keydown', blockKeys, true);
  window.addEventListener('keydown', blockKeys, false);
  window.addEventListener('keyup', blockKeys, true);
  window.addEventListener('keyup', blockKeys, false);
  window.addEventListener('keypress', blockKeys, true);
  window.addEventListener('keypress', blockKeys, false);
  
  // Also block at document level with highest priority
  document.documentElement.addEventListener('keydown', blockKeys, true);
  document.documentElement.addEventListener('keyup', blockKeys, true);
  document.documentElement.addEventListener('keypress', blockKeys, true);
  document.body.addEventListener('keydown', blockKeys, true);
  document.body.addEventListener('keyup', blockKeys, true);
  document.body.addEventListener('keypress', blockKeys, true);
}

// Force re-enter fullscreen instantly (rubber-band effect)
function forceReenterFullscreen() {
  if (!isLocked) return;
  
  console.log('HocusFocus: Forcing fullscreen re-entry...');
  
  // Create a user click event to trigger fullscreen
  const clickEvent = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    view: window
  });
  
  // Simple and effective force fullscreen with user gesture
  const forceFullscreen = () => {
    if (!document.fullscreenElement) {
      // Trigger a click on the document first to create user gesture
      document.documentElement.dispatchEvent(clickEvent);
      
      // Then request fullscreen
      setTimeout(() => {
        document.documentElement.requestFullscreen({
          navigationUI: "hide"
        }).catch(() => {});
      }, 10);
    }
  };
  
  // Try to re-enter immediately
  forceFullscreen();
  
  // Also try clicking YouTube's fullscreen button as backup
  const fullscreenBtn = document.querySelector('.ytp-fullscreen-button');
  if (fullscreenBtn) {
    setTimeout(() => {
      if (!document.fullscreenElement) {
        fullscreenBtn.click();
      }
    }, 50);
  }
}

// Override fullscreen behavior
function overrideFullscreenBehavior() {
  // Override document.exitFullscreen if locked
  if (!document.originalExitFullscreen) {
    document.originalExitFullscreen = document.exitFullscreen;
    document.originalWebkitExitFullscreen = document.webkitExitFullscreen;
    document.originalMozCancelFullScreen = document.mozCancelFullScreen;
    document.originalMsExitFullscreen = document.msExitFullscreen;
  }
  
  if (isLocked) {
    document.exitFullscreen = function() {
      console.log('HocusFocus: Blocked exitFullscreen call');
      // Return a rejected promise without trying to exit
      return Promise.reject(new Error('Fullscreen exit blocked by HocusFocus'));
    };
    document.webkitExitFullscreen = function() {
      console.log('HocusFocus: Blocked webkitExitFullscreen call');
      return Promise.reject(new Error('Fullscreen exit blocked by HocusFocus'));
    };
    document.mozCancelFullScreen = function() {
      console.log('HocusFocus: Blocked mozCancelFullScreen call');
      return Promise.reject(new Error('Fullscreen exit blocked by HocusFocus'));
    };
    document.msExitFullscreen = function() {
      console.log('HocusFocus: Blocked msExitFullscreen call');
      return Promise.reject(new Error('Fullscreen exit blocked by HocusFocus'));
    };
  }
}

// Unblock keyboard shortcuts
function unblockKeyboardShortcuts() {
  // We can't easily remove all listeners since we used anonymous functions
  // Instead, we'll reload the page which will clean everything up
  setTimeout(() => {
    window.location.reload();
  }, 500);
}

// Exit fullscreen completely
function exitFullscreen() {
  isLocked = false;
  
  // Restore original fullscreen methods first
  if (document.originalExitFullscreen) {
    document.exitFullscreen = document.originalExitFullscreen;
    document.webkitExitFullscreen = document.originalWebkitExitFullscreen;
    document.mozCancelFullScreen = document.originalMozCancelFullScreen;
    document.msExitFullscreen = document.originalMsExitFullscreen;
  }
  
  // Remove floating lock
  if (floatingLock && floatingLock.parentNode) {
    floatingLock.parentNode.removeChild(floatingLock);
    floatingLock = null;
  }
  
  // Exit fullscreen using original methods
  if (document.originalExitFullscreen) {
    try {
      document.originalExitFullscreen();
    } catch (e) {
      console.log('HocusFocus: Error calling original exitFullscreen:', e);
    }
  }
  
  // Try to find YouTube's exit fullscreen button
  const fullscreenBtn = document.querySelector('.ytp-fullscreen-button');
  if (fullscreenBtn) {
    fullscreenBtn.click();
  }
  
  // Unblock keyboard shortcuts by reloading page
  unblockKeyboardShortcuts();
}

// Monitor fullscreen status continuously (simplified - relies on event listeners mainly)
function startFullscreenMonitoring() {
  const checkInterval = setInterval(() => {
    if (!isLocked) {
      clearInterval(checkInterval);
      return;
    }
    
    const isFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
    
    // Also check YouTube's custom fullscreen
    const playerElement = document.querySelector('#movie_player');
    const isYouTubeFullscreen = playerElement && playerElement.classList.contains('ytp-fullscreen');
    
    if (!isFullscreen && !isYouTubeFullscreen && isLocked) {
      console.log('HocusFocus: Fullscreen lost in monitoring, forcing re-entry...');
      setTimeout(forceReenterFullscreen, 0);
    }
  }, 100); // Check every 100ms for faster response
}

// Setup password change listener
function setupPasswordListener() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync' && changes.focuslock_password) {
        password = changes.focuslock_password.newValue || '1111';
      }
    });
  }
}

// Setup message listener
function setupMessageListener() {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'lock') {
        showFloatingLock();
        sendResponse({ success: true });
      } else if (request.action === 'unlock') {
        exitFullscreen();
        sendResponse({ success: true });
      } else if (request.action === 'getStatus') {
        sendResponse({ isLocked });
      }
      return true; // Keep message channel open
    });
  }
}

// Initialize when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}