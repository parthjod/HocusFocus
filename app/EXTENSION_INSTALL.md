# HocusFocus Chrome Extension - Installation Guide

## How to Install the Extension

### 1. Build the Extension
```bash
cd app
npm run build
```

### 2. Load Extension in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select the `dist` folder from your project
5. The extension should now appear in your extensions list

### 3. Test the Extension
1. Go to YouTube and play any video
2. Enter fullscreen mode (click the fullscreen button or press F11)
3. You should see a green floating lock icon in the bottom-right corner
4. Click the lock to open the password dialog
5. Enter the password (default: "focus123") to exit fullscreen

## How It Works

The extension automatically detects when you enter fullscreen on YouTube and:
- Shows a floating lock button in the corner
- Blocks keyboard shortcuts (Escape, F11)
- Requires password to exit fullscreen
- Works with any YouTube video, not just demo videos

## Settings

Click the extension icon in your toolbar to:
- Change the exit password
- Enable/disable the extension
- Check current status

## Files Created

- `public/manifest.json` - Extension configuration
- `public/content.js` - Main script that runs on YouTube pages
- `public/content.css` - Styles for the floating lock
- `public/background.js` - Background service worker
- `public/popup.html` - Extension popup interface
- `public/popup.js` - Popup logic

## Default Password

The default password is `focus123`. Change it in the extension settings for security.