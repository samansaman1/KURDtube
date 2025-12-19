async function updateRules() {
    const settings = await chrome.storage.sync.get(['active', 'lang']);
    const isActive = settings.active || false;
    const targetLang = settings.lang || 'ckb';

    // Clear old rules
    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [1]
    });

    if (isActive) {
        // Force YouTube to include the translation parameter in its subtitle requests
        await chrome.declarativeNetRequest.updateDynamicRules({
            addRules: [{
                id: 1,
                priority: 1,
                action: {
                    type: "redirect",
                    redirect: {
                        transform: { 
                            queryTransform: { 
                                addOrReplaceParams: [{ key: "tlang", value: targetLang }] 
                            } 
                        }
                    }
                },
                condition: {
                    urlFilter: "api/timedtext",
                    domains: ["youtube.com"],
                    resourceTypes: ["xmlhttprequest"]
                }
            }]
        });
    }
}

// Function to reset subtitles on the current page
function refreshSubtitles() {
    const ccButton = document.querySelector(".ytp-subtitles-button");
    if (ccButton) {
        const isPressed = ccButton.getAttribute("aria-pressed") === "true";
        if (isPressed) {
            ccButton.click(); // Off
            setTimeout(() => ccButton.click(), 500); // On
        } else {
            ccButton.click(); // On
        }
    }
}

// Listen for settings changes
chrome.storage.onChanged.addListener(async () => {
    await updateRules();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url?.includes("youtube.com/watch")) {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: refreshSubtitles
        });
    }
});

// Run rules when browser starts or extension installs
chrome.runtime.onInstalled.addListener(updateRules);
chrome.runtime.onStartup.addListener(updateRules);