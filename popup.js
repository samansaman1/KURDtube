document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('translationActive');
    const langSelect = document.getElementById('destLang');

    // Load saved settings
    chrome.storage.sync.get(['active', 'lang'], (data) => {
        toggle.checked = data.active || false;
        if (data.lang) langSelect.value = data.lang;
    });

    // Save Toggle State
    toggle.addEventListener('change', () => {
        chrome.storage.sync.set({ active: toggle.checked });
    });

    // Save Language Choice
    langSelect.addEventListener('change', () => {
        chrome.storage.sync.set({ lang: langSelect.value });
    });
});