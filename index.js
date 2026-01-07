/**
 * Custom ImageGen Prompt Extension
 * 
 * Intercepts SD image generation requests and replaces the prompt
 * with a user-configured custom prompt template.
 */

const MODULE_NAME = 'custom-imagegen-prompt';

const defaultSettings = Object.freeze({
    enabled: true,
    customPrompt: ''
});

/**
 * Get or initialize extension settings
 * @returns {object} The extension settings
 */
function getSettings() {
    const { extensionSettings } = SillyTavern.getContext();
    
    if (!extensionSettings[MODULE_NAME]) {
        extensionSettings[MODULE_NAME] = structuredClone(defaultSettings);
    }

    // Ensure all default keys exist (helpful after updates)
    for (const key of Object.keys(defaultSettings)) {
        if (!Object.hasOwn(extensionSettings[MODULE_NAME], key)) {
            extensionSettings[MODULE_NAME][key] = defaultSettings[key];
        }
    }

    return extensionSettings[MODULE_NAME];
}

/**
 * Save settings to persistent storage
 */
function saveSettings() {
    const { saveSettingsDebounced } = SillyTavern.getContext();
    saveSettingsDebounced();
}

/**
 * Handle SD prompt processing event
 * @param {object} data - Event data containing prompt, generationType, message, trigger
 */
function handleSdPromptProcessing(data) {
    const settings = getSettings();
    
    // Skip if disabled or no custom prompt set
    if (!settings.enabled || !settings.customPrompt.trim()) {
        console.debug(`[${MODULE_NAME}] Skipping - enabled: ${settings.enabled}, hasPrompt: ${!!settings.customPrompt.trim()}`);
        return;
    }

    console.log(`[${MODULE_NAME}] Intercepting SD prompt`);
    console.debug(`[${MODULE_NAME}] Original prompt:`, data.prompt);
    console.debug(`[${MODULE_NAME}] Generation type:`, data.generationType);
    
    // Replace the prompt with the custom prompt
    data.prompt = settings.customPrompt;
    
    console.debug(`[${MODULE_NAME}] New prompt:`, data.prompt);
}

/**
 * Create and inject the settings UI
 */
function createUI() {
    const settings = getSettings();
    
    const settingsHtml = `
        <div class="custom-imagegen-prompt-settings">
            <div class="inline-drawer">
                <div class="inline-drawer-toggle inline-drawer-header">
                    <b>Custom ImageGen Prompt</b>
                    <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
                </div>
                <div class="inline-drawer-content">
                    <div class="custom-imagegen-prompt-block">
                        <label class="checkbox_label" for="custom_imagegen_enabled">
                            <input type="checkbox" id="custom_imagegen_enabled" ${settings.enabled ? 'checked' : ''} />
                            <span>Enable Custom Prompt</span>
                        </label>
                    </div>
                    <div class="custom-imagegen-prompt-block">
                        <label for="custom_imagegen_prompt">
                            <span>Custom Prompt Template</span>
                        </label>
                        <textarea 
                            id="custom_imagegen_prompt" 
                            class="text_pole textarea_compact" 
                            rows="8" 
                            placeholder="Enter your custom prompt template here...

Available macros: {{user}}, {{char}}, etc."
                        >${settings.customPrompt}</textarea>
                        <small class="custom-imagegen-hint">
                            This prompt will replace the default image generation prompt.
                            Leave empty to use original behavior.
                        </small>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Find the extensions settings container and append our UI
    const container = document.getElementById('extensions_settings');
    if (container) {
        container.insertAdjacentHTML('beforeend', settingsHtml);
        
        // Wire up event handlers
        const enabledCheckbox = document.getElementById('custom_imagegen_enabled');
        const promptTextarea = document.getElementById('custom_imagegen_prompt');
        
        enabledCheckbox?.addEventListener('change', (e) => {
            const settings = getSettings();
            settings.enabled = e.target.checked;
            saveSettings();
            console.log(`[${MODULE_NAME}] Enabled: ${settings.enabled}`);
        });
        
        promptTextarea?.addEventListener('input', (e) => {
            const settings = getSettings();
            settings.customPrompt = e.target.value;
            saveSettings();
        });
        
        console.log(`[${MODULE_NAME}] UI created successfully`);
    } else {
        console.error(`[${MODULE_NAME}] Could not find extensions_settings container`);
    }
}

/**
 * Initialize the extension
 */
function init() {
    console.log(`[${MODULE_NAME}] Initializing...`);
    
    const { eventSource, event_types } = SillyTavern.getContext();
    
    // Load settings (this also initializes defaults if needed)
    getSettings();
    
    // Create the UI
    createUI();
    
    // Register event listener for SD prompt processing
    eventSource.on(event_types.SD_PROMPT_PROCESSING, handleSdPromptProcessing);
    
    console.log(`[${MODULE_NAME}] Initialized successfully`);
}

// Initialize when jQuery is ready
jQuery(async () => {
    init();
});
