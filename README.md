# Custom ImageGen Prompt Extension for SillyTavern

A simple extension that intercepts Stable Diffusion image generation requests and replaces the prompt with your custom template.

## Installation

### Method 1: Manual Installation
1. Copy this folder (`custom-imagegen-prompt`) to your SillyTavern extensions directory:
   - **All users:** `SillyTavern/public/scripts/extensions/third-party/`
   - **Single user:** `SillyTavern/data/<your-handle>/extensions/`

2. Restart SillyTavern

3. Enable the extension in **Extensions > Manage Extensions**

### Method 2: Git Clone
```bash
cd SillyTavern/public/scripts/extensions/third-party/
git clone <your-repo-url> custom-imagegen-prompt
```

## Usage

1. Open **Extensions** panel in SillyTavern
2. Find **Custom ImageGen Prompt** in the extensions list
3. Enable the extension with the checkbox
4. Enter your custom prompt template in the textarea

The custom prompt will replace the default SD prompt whenever image generation is triggered.

## How It Works

This extension hooks into the `SD_PROMPT_PROCESSING` event, which fires before any image generation request is sent. When enabled and a custom prompt is set, it replaces the original prompt entirely with your template.

### Use Case: LLM Scene Description Pipeline

This extension is designed to work with a ComfyUI workflow where:

1. **SillyTavern** sends a custom prompt asking the chat LLM to describe the current scene from `{{user}}`'s perspective
2. That description is sent to **ComfyUI** as the image prompt
3. A **LLM Prompt Processor** node in ComfyUI converts the description into booru tags + natural language prompt
4. Those outputs feed into **TIPO** or similar nodes for final prompt generation

### Example Custom Prompt

```
Describe the current scene from {{user}}'s perspective in 2-3 sentences. 
Focus on what {{user}} can see: the environment, any characters present, 
their appearance, poses, and expressions. Be specific and visual.
```

## Settings

| Setting | Description |
|---------|-------------|
| **Enable Custom Prompt** | Toggle the extension on/off |
| **Custom Prompt Template** | Your replacement prompt text. Leave empty to use original behavior. |

## Debugging

Check the browser console for logs prefixed with `[custom-imagegen-prompt]` to see when the extension intercepts prompts and what modifications are made.

## License

MIT
