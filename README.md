# HocusFocus - YouTube Focus Lock

A Chrome browser extension that locks you in fullscreen YouTube videos to prevent distractions and maintain focus.

## Features

- 🎯 **Instant Rubber-Band Fullscreen**: Any exit attempt (Esc, F11, etc.) immediately snaps back to fullscreen
- 🔒 **3-Stage Password Exit**: Must enter password twice with confirmation to truly exit
- 🚫 **Keyboard Shortcut Blocking**: Blocks Escape, F11, Alt+Enter with notifications
- 📱 **Floating Lock Button**: Appears immediately when entering fullscreen
- ⚡ **Real-Time Monitoring**: 100ms check interval for instant response
- 🎨 **Clean UI**: Modern design with smooth animations

## Installation

1. Clone this repository
2. Run `npm install` and `npm run build:extension`
3. Go to Chrome Extensions (`chrome://extensions/`)
4. Enable "Developer mode"
5. Click "Load unpacked" and select the `dist` folder

## Usage

1. Go to YouTube and play any video
2. Click the fullscreen button
3. Green floating lock appears immediately
4. Try to exit with Esc/F11 - you'll see the rubber-band effect!
5. Click the floating lock and enter password (default: "1111") twice
6. Only then can you truly exit fullscreen

## Default Password

The default password is **"1111"**. Change it in the extension popup.

## Development

```bash
# Install dependencies
npm install

# Build extension
npm run build:extension

# Development mode
npm run dev
```

## File Structure

```
├── public/
│   ├── manifest.json          # Extension manifest
│   ├── content.js            # Main content script for YouTube
│   ├── content.css           # Styles for floating lock
│   ├── background.js          # Background service worker
│   ├── popup.html            # Extension popup UI
│   ├── popup.js              # Popup logic
│   └── icons/               # Extension icons
├── src/                     # React app (web interface)
└── dist/                     # Built extension files
```

## How It Works

1. **Detection**: Monitors YouTube fullscreen events and CSS classes
2. **Blocking**: Overrides browser fullscreen API and keyboard events
3. **Rubber-Band**: Immediate `document.documentElement.requestFullscreen()` on any exit
4. **Security**: 3-stage password confirmation prevents accidental exits

## Browser Support

- ✅ Chrome (Manifest V3)
- ✅ Edge (Chromium-based)
- 🔄 Firefox (requires manifest conversion)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on YouTube
5. Submit a Pull Request

## License

MIT License - see LICENSE file for details.

---

**Built with ❤️ for focus and productivity enthusiasts**