// ===========================================================
// Streamlined Report Client Logic (Full Polling Implementation)
// Goal: Communicate Code Editor -> Backend API -> Console/Plot.
// =========================================================

// --- Global Constants ---
const POLLING_INTERVAL = 2000; // 2 seconds
const DOC_DIR = './docs/commands/';

// --- DOM Element Helpers ---
const rScriptInput = document.getElementById('rScriptInput');
const runRCodeButton = document.getElementById('runRCodeButton');
const helpCanvas = document.getElementById('help-canvas');
const helpContentArea = document.createElement('div'); // Target for rendered docs

// Initialize the help canvas content area
document.getElementById('doc-content').appendChild(helpContentArea);

// --- Utility Functions ---

/**
 * Helper to update the Console Output div in the DOM.
 * @param {string} message - HTML content to display.
 */
function showStatusMessage(message) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `<p>${message}</p>`;
}

/**
 * Displays a static informational popup.
 */
function displayInfoPopup() {
    showStatusMessage("System Info: Code execution runs against the R worker service backend. The output is logged to the console below.");
}

/**
 * Simulates loading documentation for a given command.
 * @param {string} command - The command name (e.g., 'plot').
 */
async function loadAndRenderDocumentation(command) {
    const mockMarkdownContent = `
    ### Documentation for ?${command}()
    
    **Purpose:** This function is provided as a reference for generating specific visualizations.
    **Syntax:** \`r\
plot_function(data, x, y, ...)\`
    
    *This documentation simulates the retrieval of help content from a backend service.*`;
    
    // Simulate rendering Markdown to HTML
    helpContentArea.innerHTML = `
        <h3 style=\"color: var(--color-text);\">Documentation for *?${command}()*</h3>
        ${mockMarkdownContent.split('\
').map(line => line.trim()).filter(line => line.length > 0).join('<br>')} 
    `;
    
    showStatusMessage(`Documentation loaded for :?${command}()`);
}

// --- Polling Logic ---

/**
 * Polls the backend job status until the job is 'completed' or a timeout is reached.
 * @param {string} jobId - The ID of the running job.
 */
async function pollJobStatus(jobId) {
    let attempt = 0;
    const maxAttempts = 20; // Timeout after 40 seconds (20 * 2s)

    while (attempt < maxAttempts) {
        console.log(`Polling job status (Attempt ${attempt + 1}/${maxAttempts})...`);
        try { 
            const response = await fetch(`/api/get_job_status/${jobId}`);
            const result = await response.json();

            if (response.ok) {
                if (result.status === 'pending') {
                    showStatusMessage(`Job ${jobId} is still running... (Attempt ${attempt + 1})...`);
                    await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL));
                    attempt++;
                    return pollJobStatus(jobId); // Recursive call
                } else if (result.status === 'completed') {
                    document.getElementById('result').innerHTML = `<pre style=\"color: #eee;
White-space: pre-wrap; margin: 0;\">---
${result.output}
---
</pre>`;

                    if (result.has_plot) {
                        document.getElementById('plot-frame').innerHTML = `<img src=\"/api/get_job_plot/${jobId}\" alt=\"Generated Plot\" style=\"max-width: 100%; max-height: 100%; border-radius: 5px;\">`;
                    } else {
                        document.getElementById('plot-frame').innerHTML = `<p style=\"color:#aaa; margin:0;\">No plot generated or available for this result.</p>`;
                    }
                    return true; // Success
                }
                return false; // Should not happen based on status
            } else {
                showStatusMessage(`🚨 Polling Error: Backend responded with an error: ${result.error || 'Unknown error.'}`);
                return false; // Failure
            }
        } catch (error) {
            showStatusMessage(`Network or Fetch Error during polling: ${error.message}`);
            return false;
        }
    }

    showStatusMessage(`❌ TIMEOUT: Failed to retrieve job result after ${maxAttempts * POLLING_INTERVAL / 1000} seconds. The job might have failed silently or timed out on the server.`);
    return false; // Timeout failure
}

// --- Event Handlers ---

/**
 * Main handler for processing code execution.
 */
async function handleCodeRun() {
    const code = rScriptInput.value;
    if (!code.trim()) {
        showStatusMessage("Please enter R code or a command prefix like ?help() before running.");
        return;
    }

    // 1. Check for a ?funcname or ?funcname() help prefix
    const commandMatch = code.trim().match(/^\?([a-zA-Z0-9._]+)\s*(?:\(\))?\s*$/);

    if (commandMatch) {
        const funcName = commandMatch[1];
        const rCode = `cat(paste(capture.output(help("${funcName}", help_type="text")), collapse="\\n"))`;
        showStatusMessage(`Fetching R documentation for '${funcName}'...`);
        runRCodeButton.disabled = true;
        try {
            const response = await fetch('/api/run_r_script', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ r_code: rCode })
            });
            const result = await response.json();
            if (response.ok) {
                await pollJobStatus(result.job_id);
            } else {
                showStatusMessage(`Error fetching help: ${result.error || 'Unknown error.'}`);
            }
        } catch (error) {
            showStatusMessage(`Network error: ${error.message}`);
        } finally {
            runRCodeButton.disabled = false;
        }
        return;
    }

    // 2. Code Execution Path (The core logic)
    showStatusMessage("Submitting code to backend for execution. Please wait, polling for results...");
    runRCodeButton.disabled = true;
    
    try {
        const response = await fetch('/api/run_r_script', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ r_code: code })
        });

        const result = await response.json();

        if (response.ok) {
            const jobId = result.job_id;
            showStatusMessage(`Job ${jobId} submitted successfully. Starting result polling...`);
            
            // *** NEW: Start the Polling Cycle ***
            await pollJobStatus(jobId);
        } else {
            showStatusMessage(`Error running code: ${result.error || 'Unknown backend error.'}`);
        }

    } catch (error) {
        showStatusMessage(`Network or Fetch Error: ${error.message}`);
    } finally {
        runRCodeButton.disabled = false;
    }
}

// --- Display and Setup Functions ---

function displayHelpPopup() {
    const helpTitle = document.querySelector('#help-canvas h3');
    const helpContent = document.querySelector('#help-canvas > ul');
    // We rely on the doc-content area now, so we just show the panel
    helpCanvas.setAttribute('tabindex', '0');
    helpCanvas.style.display = 'block';
}

// --- Initialization and Event Listeners ---

// The standard 'Enter' key event triggers the process.
runRCodeButton.addEventListener('click', handleCodeRun);

// We listen for keydown on the textarea, but only allow Enter key press to trigger, 
// simulating a traditional code execution flow.
rScriptInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault(); 
        handleCodeRun();
    }
});

/**
 * Sets up dynamic UI behavior (e.g., showing/hiding help panel).
 */
function setupInputListener() {
    rScriptInput.addEventListener('input', (event) => {
        const input = event.target.value;
        // Check for command prefix just to toggle the panel visibility
        const commandMatch = input.trim().match(/^\\s*?\\?([a-zA-Z0-9]+)\\s*\\(\\)\\s*$/);
        
        if (commandMatch) {
            helpCanvas.style.display = 'block';
        } else if (input.trim().length > 0) {
            helpCanvas.style.display = 'none';
        } else {
            helpCanvas.style.display = 'none';
        }
    });
}

// --- Startup ---

document.addEventListener('DOMContentLoaded', () => {
    // Initial setup
    helpCanvas.style.display = 'none';
    showStatusMessage("System ready. Enter your code or use a command prefix like ?help() for guidance to test the flow.");
    setupInputListener();
});