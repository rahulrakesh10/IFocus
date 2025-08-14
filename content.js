// Instagram Focus Mode - Content Script
let focusModeEnabled = true;

// Inject CSS styles
function injectStyles() {
  if (document.getElementById('instagram-focus-styles')) return;
  
  const style = document.createElement('style');
  style.id = 'instagram-focus-styles';
  style.textContent = `
    /* Instagram Focus Mode Styles - Conservative Approach */
    
    /* Only hide specific feed posts, not containers */
    .instagram-focus-mode main[role="main"] > div > div > div > div > article {
      display: none !important;
    }

    /* Hide stories row specifically */
    .instagram-focus-mode main[role="main"] > div > div > div > div > div:has([role="button"][aria-label*="story" i]) {
      display: none !important;
    }

    /* Hide explore content */
    .instagram-focus-mode main:has([href*="/explore/"]) > div > div > div > div > div:not(:has([role="dialog"])) {
      display: none !important;
    }

    /* Hide reels content */
    .instagram-focus-mode main:has([href*="/reels/"]) > div > div > div > div > div:not(:has([role="dialog"])) {
      display: none !important;
    }

    /* Hide suggested content */
    .instagram-focus-mode div:has(span:contains("Suggested for you")) {
      display: none !important;
    }

    /* ALWAYS keep navigation visible */
    .instagram-focus-mode nav,
    .instagram-focus-mode header,
    .instagram-focus-mode [role="navigation"] {
      display: flex !important;
      visibility: visible !important;
    }

    /* NEVER touch message containers */
    .instagram-focus-mode [href*="/direct/"],
    .instagram-focus-mode [role="dialog"],
    .instagram-focus-mode [data-testid="direct-inbox"],
    .instagram-focus-mode main:has([href*="/direct/"]),
    .instagram-focus-mode main:has([role="dialog"]) {
      display: block !important;
      visibility: visible !important;
    }

    /* Keep all message-related elements visible */
    .instagram-focus-mode [aria-label*="message" i],
    .instagram-focus-mode [aria-label*="direct" i],
    .instagram-focus-mode [data-testid*="direct"],
    .instagram-focus-mode [data-testid*="message"],
    .instagram-focus-mode button[aria-label*="Send"],
    .instagram-focus-mode textarea,
    .instagram-focus-mode input[placeholder*="message" i] {
      display: block !important;
      visibility: visible !important;
    }

    /* Show helpful message on home page */
    .instagram-focus-mode body:has([href="/"][aria-current="page"]) main::before {
      content: "📱 Focus Mode Active - Click the Messages icon to chat with friends";
      display: flex;
      justify-content: center;
      align-items: center;
      height: 60vh;
      font-size: 18px;
      color: #8e8e8e;
      text-align: center;
      font-weight: 500;
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 1000;
    }

    /* Keep search functional */
    .instagram-focus-mode input[placeholder*="Search" i],
    .instagram-focus-mode [role="textbox"][placeholder*="Search" i] {
      display: block !important;
      visibility: visible !important;
    }

    /* Highlight messages icon */
    .instagram-focus-mode [href="/direct/inbox/"] svg,
    .instagram-focus-mode [aria-label*="Direct" i] svg {
      color: #0095f6 !important;
    }

    /* Keep all buttons and inputs functional */
    .instagram-focus-mode button,
    .instagram-focus-mode input,
    .instagram-focus-mode textarea,
    .instagram-focus-mode a {
      pointer-events: auto !important;
    }

    /* Hide Meta footer links */
    .instagram-focus-mode footer,
    .instagram-focus-mode [href*="meta.com"],
    .instagram-focus-mode [href*="/about/"],
    .instagram-focus-mode [href*="/blog/"],
    .instagram-focus-mode [href*="/jobs/"],
    .instagram-focus-mode [href*="/help/"],
    .instagram-focus-mode [href*="/api/"],
    .instagram-focus-mode [href*="/privacy/"],
    .instagram-focus-mode [href*="/terms/"],
    .instagram-focus-mode [href*="/locations/"],
    .instagram-focus-mode [href*="instagram-lite"],
    .instagram-focus-mode [href*="meta-ai"],
    .instagram-focus-mode [href*="threads"],
    .instagram-focus-mode [href*="contact-uploading"],
    .instagram-focus-mode [href*="verified"] {
      display: none !important;
    }

    /* Hide Meta header */
    .instagram-focus-mode header:has([href*="meta.com"]) {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}

// Load saved state
chrome.storage.local.get(['focusMode'], function(result) {
  focusModeEnabled = result.focusMode !== false; // Default to true
  injectStyles(); // Inject CSS first
  if (focusModeEnabled) {
    enableFocusMode();
  }
});

// Listen for toggle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleFocus') {
    focusModeEnabled = request.enabled;
    if (focusModeEnabled) {
      enableFocusMode();
    } else {
      disableFocusMode();
    }
  }
});

function enableFocusMode() {
  document.documentElement.classList.add('instagram-focus-mode');
  
  // Very conservative observer - only hide new feed posts
  const observer = new MutationObserver((mutations) => {
    if (!focusModeEnabled) return;
    
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) { // Element node
          // Only hide if it's a feed post and not in messages
          if (node.matches && node.matches('article') && !node.closest('[role="dialog"]') && !node.closest('[href*="/direct/"]')) {
            node.style.display = 'none';
          }
        }
      });
    });
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function disableFocusMode() {
  document.documentElement.classList.remove('instagram-focus-mode');
}

// Add a floating message to remind user they're in focus mode
function addFocusModeIndicator() {
  if (document.getElementById('focus-mode-indicator')) return;
  
  const indicator = document.createElement('div');
  indicator.id = 'focus-mode-indicator';
  indicator.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      right: 20px;
      background: #0095f6;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      z-index: 10000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    ">
      📱 Focus Mode Active
    </div>
  `;
  document.body.appendChild(indicator);
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    if (indicator && indicator.parentNode) {
      indicator.style.opacity = '0';
      indicator.style.transition = 'opacity 0.3s';
      setTimeout(() => {
        if (indicator && indicator.parentNode) {
          indicator.parentNode.removeChild(indicator);
        }
      }, 300);
    }
  }, 3000);
}

// Initialize focus mode indicator when enabled
if (focusModeEnabled) {
  document.addEventListener('DOMContentLoaded', addFocusModeIndicator);
}