// Popup script for Instagram Focus Mode Extension

document.addEventListener('DOMContentLoaded', function() {
  const toggle = document.getElementById('focusToggle');
  const status = document.getElementById('status');
  
  // Load current state
  chrome.storage.local.get(['focusMode'], function(result) {
    const isEnabled = result.focusMode !== false; // Default to true
    updateToggleState(isEnabled);
    updateStatus(isEnabled);
  });
  
  // Handle toggle click
  toggle.addEventListener('click', function() {
    const currentlyActive = toggle.classList.contains('active');
    const newState = !currentlyActive;
    
    // Update storage
    chrome.storage.local.set({ focusMode: newState });
    
    // Update UI
    updateToggleState(newState);
    updateStatus(newState);
    
    // Send message to content script with proper error handling
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs[0] && tabs[0].url && tabs[0].url.includes('instagram.com')) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'toggleFocus',
          enabled: newState
        }).catch(function(error) {
          // Silently handle connection errors - the content script will pick up the state when it loads
          console.log('Content script not ready yet, but state saved');
        });
      }
    });
  });
  
  function updateToggleState(isEnabled) {
    if (isEnabled) {
      toggle.classList.add('active');
    } else {
      toggle.classList.remove('active');
    }
  }
  
  function updateStatus(isEnabled) {
    if (isEnabled) {
      status.textContent = '🎯 Focus Mode Active';
      status.className = 'status active';
    } else {
      status.textContent = '📱 Normal Instagram Mode';
      status.className = 'status inactive';
    }
  }
});

// Check if we're on Instagram
chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
  const currentTab = tabs[0];
  
  if (!currentTab.url || !currentTab.url.includes('instagram.com')) {
    document.body.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #666;">
        <h2>📱 Instagram Focus</h2>
        <p>This extension only works on Instagram.com</p>
        <p style="font-size: 14px; margin-top: 20px;">
          Navigate to Instagram to use Focus Mode
        </p>
      </div>
    `;
  }
});