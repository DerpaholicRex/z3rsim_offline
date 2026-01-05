// Content script for alttpr.com seed pages
// Adds "Open in Simulator" button and handles seed data transfer

console.log('🔌 ALTTPR Simulator Bridge extension loaded on alttpr.com');

// Configuration
const SIMULATOR_URLS = {
    production: 'https://derpaholicrex.github.io/z3rsim_offline',  // TODO: Update with actual GitHub Pages URL
    localhost: 'http://localhost:8080'
};

// Detect if we're on a seed page
function isSeedPage() {
    const path = window.location.pathname;
    return path.match(/\/h\/[A-Za-z0-9]+$/);
}

// Extract hash from URL
function getSeedHash() {
    const match = window.location.pathname.match(/\/h\/([A-Za-z0-9]+)$/);
    return match ? match[1] : null;
}

// Get the appropriate simulator URL (check localhost first, then production)
async function getSimulatorUrl() {
    // Try localhost first for development
    try {
        const response = await fetch(SIMULATOR_URLS.localhost, { method: 'HEAD', mode: 'no-cors' });
        return SIMULATOR_URLS.localhost;
    } catch (e) {
        // Localhost not available, use production
        return SIMULATOR_URLS.production;
    }
}

// Add the "Open in Simulator" button
function injectButton() {
    if (!isSeedPage()) {
        console.log('ℹ️ Not a seed page, skipping button injection');
        return;
    }

    const hash = getSeedHash();
    if (!hash) {
        console.log('❌ Could not extract seed hash from URL');
        return;
    }

    // Check if button already exists
    if (document.getElementById('z3rsim-bridge-button')) {
        return; // Already injected
    }

    console.log('✅ Seed page detected, hash:', hash);

    // Create the button
    const button = document.createElement('button');
    button.id = 'z3rsim-bridge-button';
    button.innerHTML = '🎮 Open in Z3R Simulator';
    button.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 12px 24px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 8px;
        font-weight: bold;
        font-size: 16px;
        cursor: pointer;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        transition: all 0.3s ease;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `;

    // Hover effects
    button.onmouseenter = () => {
        button.style.transform = 'translateY(-2px)';
        button.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
    };
    button.onmouseleave = () => {
        button.style.transform = 'translateY(0)';
        button.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
    };

    // Click handler
    button.onclick = async () => {
        await loadSeedInSimulator(hash, button);
    };

    document.body.appendChild(button);
    console.log('✅ Button injected successfully');
}

// Main function to load seed in simulator
async function loadSeedInSimulator(hash, button) {
    const originalText = button.innerHTML;

    try {
        // Update button to loading state
        button.innerHTML = '⏳ Loading seed...';
        button.disabled = true;
        button.style.cursor = 'wait';

        console.log('📡 Fetching seed data for hash:', hash);

        // Fetch seed data from alttpr.com (extension bypasses CORS!)
        const response = await fetch(`https://alttpr.com/hash/${hash}`);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Seed not found. It may have expired.');
            } else if (response.status === 429) {
                throw new Error('Rate limit exceeded. Please wait before trying again.');
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        }

        const seedData = await response.json();
        console.log('✅ Seed data retrieved:', seedData);

        // Check if this is a race mode seed (no spoiler)
        if (!seedData.spoiler || Object.keys(seedData.spoiler).length === 0) {
            throw new Error('This is a race mode seed with no spoiler data. Cannot load into simulator.');
        }

        // Store in chrome.storage for the simulator to retrieve
        await chrome.storage.local.set({
            pendingSeed: {
                hash: hash,
                spoiler: seedData.spoiler,
                meta: seedData.meta || {},
                timestamp: Date.now()
            }
        });

        console.log('💾 Seed data stored in chrome.storage.local');

        // Update button
        button.innerHTML = '🚀 Opening simulator...';

        // Get simulator URL and open in new tab
        // Open at home route (not game) so data loads before game initializes
        const simulatorUrl = await getSimulatorUrl();
        const fullUrl = `${simulatorUrl}/#/?fromExtension=true&hash=${hash}`;

        console.log('🌐 Opening simulator at:', fullUrl);
        window.open(fullUrl, '_blank');

        // Success feedback
        button.innerHTML = '✅ Opened!';
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
            button.style.cursor = 'pointer';
        }, 2000);

    } catch (error) {
        console.error('❌ Failed to load seed:', error);

        // Show error on button
        button.innerHTML = '❌ Error (see console)';
        button.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';

        // Alert user with details
        alert(`Failed to load seed:\n\n${error.message}\n\nCheck the browser console for more details.`);

        // Reset button after delay
        setTimeout(() => {
            button.innerHTML = originalText;
            button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            button.disabled = false;
            button.style.cursor = 'pointer';
        }, 3000);
    }
}

// Initialize - inject button when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectButton);
} else {
    injectButton();
}

// Watch for URL changes (for single-page apps)
let lastUrl = window.location.href;
new MutationObserver(() => {
    const currentUrl = window.location.href;
    if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        console.log('🔄 URL changed, re-checking for seed page');
        injectButton();
    }
}).observe(document.body, { childList: true, subtree: true });

console.log('✅ ALTTPR Simulator Bridge content script initialized');
