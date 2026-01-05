// Content script for Z3R Simulator
// Receives seed data from chrome.storage and injects it into the page

console.log('🔌 ALTTPR Simulator Bridge extension loaded on simulator');

// Check if the page was opened from the extension
function isExtensionLaunch() {
    const hash = window.location.hash;
    return hash.includes('fromExtension=true');
}

// Extract hash from URL parameters
function getHashFromUrl() {
    const hashParts = window.location.hash.split('?');
    if (hashParts.length < 2) return null;

    const params = new URLSearchParams(hashParts[1]);
    return params.get('hash');
}

// Main function to inject seed data into page
async function injectSeedData() {
    if (!isExtensionLaunch()) {
        console.log('ℹ️ Not launched from extension, skipping seed injection');
        return;
    }

    const hash = getHashFromUrl();
    if (!hash) {
        console.warn('⚠️ Extension launch detected but no hash in URL');
        return;
    }

    console.log('🔍 Extension launch detected, looking for seed:', hash);

    try {
        // Retrieve seed data from chrome.storage
        const result = await chrome.storage.local.get('pendingSeed');
        const pendingSeed = result.pendingSeed;

        if (!pendingSeed) {
            console.error('❌ No pending seed found in storage');
            return;
        }

        // Verify hash matches
        if (pendingSeed.hash !== hash) {
            console.warn('⚠️ Hash mismatch:', {
                expected: hash,
                found: pendingSeed.hash
            });
            // Continue anyway - might be a timing issue
        }

        // Check if seed is stale (older than 5 minutes)
        const age = Date.now() - pendingSeed.timestamp;
        if (age > 5 * 60 * 1000) {
            console.warn('⚠️ Seed data is stale (older than 5 minutes)');
        }

        console.log('✅ Found pending seed in storage:', {
            hash: pendingSeed.hash,
            age: `${Math.round(age / 1000)}s`
        });

        // Inject seed data into page context via CustomEvent
        // The simulator's index.html has a listener for this event
        window.dispatchEvent(new CustomEvent('z3rsim-seed-data', {
            detail: {
                hash: pendingSeed.hash,
                spoiler: pendingSeed.spoiler,
                meta: pendingSeed.meta
            }
        }));

        console.log('📤 Seed data dispatched to page via CustomEvent');

        // Clean up storage after successful injection
        await chrome.storage.local.remove('pendingSeed');
        console.log('🧹 Cleaned up pending seed from storage');

    } catch (error) {
        console.error('❌ Failed to inject seed data:', error);
    }
}

// Wait for DOMContentLoaded to ensure the page's event listeners are registered
// The page registers its 'z3rsim-seed-data' listener during DOMContentLoaded,
// so we must wait for that before dispatching our event
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('📄 Simulator page loaded, injecting seed data...');
        // Small delay to ensure page scripts have executed
        setTimeout(injectSeedData, 100);
    });
} else {
    // DOM already loaded
    console.log('📄 Simulator page already loaded, injecting seed data...');
    setTimeout(injectSeedData, 100);
}

console.log('✅ ALTTPR Simulator Bridge content script initialized on simulator');
