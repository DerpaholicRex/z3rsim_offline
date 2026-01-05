# ALTTPR Simulator Bridge - Browser Extension

A Chrome extension that bridges alttpr.com seed pages with the Z3R Simulator, allowing one-click loading of seeds directly into the simulator.

## Features

- 🎮 **One-Click Loading** - Adds "Open in Z3R Simulator" button to alttpr.com seed pages
- 🚫 **Bypasses CORS** - Extension permissions allow direct API access without CORS restrictions
- 🔄 **Seamless Integration** - Automatically transfers seed data via chrome.storage
- ✅ **Error Handling** - Handles expired seeds, race mode, and network issues gracefully
- 🌐 **Localhost Support** - Works with both local development (localhost:8080) and production

## Installation

### For Development/Testing

1. **Open Chrome Extensions**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

2. **Load Extension**
   - Click "Load unpacked"
   - Select the `extension/` directory from this project

3. **Configure Simulator URL** (Production only)
   - Edit `content-alttpr.js`
   - Update the `SIMULATOR_URLS.production` value:
     ```javascript
     production: 'https://YOUR-USERNAME.github.io/z3rsim_offline'
     ```

### For Production Distribution

1. **Add Icons**
   - Create icon images: 16x16, 48x48, 128x128 PNG files
   - Place in `extension/icons/` directory as `icon16.png`, `icon48.png`, `icon128.png`

2. **Package Extension**
   - Zip the `extension/` directory contents
   - Upload to Chrome Web Store (requires developer account)

## How It Works

### Architecture

```
┌─────────────────┐          ┌──────────────────┐          ┌──────────────────┐
│  alttpr.com     │          │  Extension       │          │  Z3R Simulator   │
│                 │          │                  │          │                  │
│  [Seed Page]    │          │  chrome.storage  │          │  [Game Page]     │
│      ↓          │          │                  │          │                  │
│  [Open Button]──┼─────────→│  Store seed data │          │                  │
│                 │          │        ↓         │          │                  │
│                 │          │  Open new tab────┼─────────→│  Load seed       │
│                 │          │                  │          │  via CustomEvent │
└─────────────────┘          └──────────────────┘          └──────────────────┘
```

### Flow

1. **User visits alttpr.com seed page** (e.g., `/h/YMD3Prr2GA`)
   - `content-alttpr.js` detects seed page
   - Injects "Open in Z3R Simulator" button

2. **User clicks button**
   - Fetches seed data from `https://alttpr.com/hash/{hash}`
   - Stores in `chrome.storage.local` as `pendingSeed`
   - Opens simulator in new tab with `?fromExtension=true&hash=XXX`

3. **Simulator tab opens**
   - `content-simulator.js` runs at `document_start`
   - Reads `pendingSeed` from `chrome.storage.local`
   - Dispatches `CustomEvent('z3rsim-seed-data')` to page
   - Simulator's event listener (in `index.html`) receives data
   - Loads seed using existing functions
   - Shows success notification

4. **Cleanup**
   - Extension removes `pendingSeed` from storage
   - User can start playing!

## Configuration Options

### Simulator URL Detection

The extension automatically detects the simulator URL:

1. **Development Mode** - Tries `http://localhost:8080` first
2. **Production Mode** - Falls back to GitHub Pages URL

To change the production URL, edit `content-alttpr.js`:

```javascript
const SIMULATOR_URLS = {
    production: 'https://YOUR-USERNAME.github.io/z3rsim_offline',
    localhost: 'http://localhost:8080'
};
```

### Host Permissions

The `manifest.json` includes permissions for:
- `alttpr.com` - To add button and fetch seed data
- `*.github.io` - For GitHub Pages deployments
- `localhost` and `127.0.0.1` - For local development

## Files

- **manifest.json** - Extension configuration, permissions, content scripts
- **content-alttpr.js** - Runs on alttpr.com, adds button and handles seed fetching
- **content-simulator.js** - Runs on simulator, receives and injects seed data
- **icons/** - Extension icons (16x16, 48x48, 128x128)

## Troubleshooting

### Button doesn't appear on alttpr.com
- Check that you're on a seed page (URL like `/h/ABC123`)
- Open console (F12) and look for extension logs starting with 🔌
- Verify extension is enabled in `chrome://extensions/`

### Seed doesn't load in simulator
- Check browser console for error messages
- Verify the simulator is running (for localhost testing)
- Check that the hash in the URL matches
- Look for the CustomEvent dispatch in console logs

### CORS errors
- This shouldn't happen with the extension! If you see CORS errors, the extension may not be properly loaded
- Verify permissions in `manifest.json`
- Reload the extension from `chrome://extensions/`

### Production URL not working
- Update `SIMULATOR_URLS.production` in `content-alttpr.js`
- Make sure the GitHub Pages site is published
- Check that the URL pattern in `manifest.json` matches your domain

## Development

### Testing Locally

1. Run the simulator locally:
   ```bash
   python3 -m http.server 8080
   ```

2. Load extension in Chrome (see Installation above)

3. Visit an alttpr.com seed page:
   - Generate a seed at https://alttpr.com/en/randomizer
   - Or use an existing seed like https://alttpr.com/en/h/YMD3Prr2GA

4. Click "Open in Z3R Simulator" button

5. Check console logs in both tabs for debugging

### Debugging

Enable verbose logging:
- Open both alttpr.com and simulator tabs
- Open DevTools console (F12) in both
- Look for messages prefixed with 🔌, 📡, 💾, etc.

## Known Limitations

- **Seed Expiration** - alttpr.com seeds expire after ~30 days
- **Race Mode Seeds** - Seeds without spoilers cannot be loaded
- **Rate Limiting** - alttpr.com may rate-limit API requests

## Future Enhancements

- [ ] Options page for configuring simulator URL
- [ ] Support for multiple simulator instances
- [ ] Seed history/favorites
- [ ] Custom button styling options
- [ ] Automatic seed refresh before expiration

## License

This extension is part of the z3rsim_offline project.
