const POLLING_INTERVAL = 500;

const rScriptInput = document.getElementById('rScriptInput');
const runRCodeButton = document.getElementById('runRCodeButton');

function showStatusMessage(message) {
    document.getElementById('result').innerHTML = `<p style="color:#aaa;">${message}</p>`;
}

async function pollJobStatus(jobId) {
    const maxAttempts = 30;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await new Promise(r => setTimeout(r, POLLING_INTERVAL));
        try {
            const response = await fetch(`/api/get_job_status/${jobId}`);
            const result = await response.json();

            if (!response.ok) {
                showStatusMessage(`Error: ${result.error || 'Unknown error.'}`);
                return;
            }
            if (result.status === 'pending') {
                showStatusMessage(`Running... (${(attempt + 1) * 2}s)`);
                continue;
            }
            if (result.status === 'completed') {
                document.getElementById('result').innerHTML =
                    `<pre style="color:#eee; white-space:pre-wrap; margin:0;">${result.output}</pre>`;
                document.getElementById('plot-frame').innerHTML = result.has_plot
                    ? `<img src="/api/get_job_plot/${jobId}" alt="Generated Plot" style="max-width:100%; border-radius:5px;">`
                    : `<p style="color:#aaa; margin:0;">No plot generated.</p>`;
                return;
            }
        } catch (error) {
            showStatusMessage(`Network error: ${error.message}`);
            return;
        }
    }
    showStatusMessage(`Timed out after ${maxAttempts * POLLING_INTERVAL / 1000}s.`);
}

async function handleCodeRun() {
    const code = rScriptInput.value;
    if (!code.trim()) {
        showStatusMessage("Please enter some R code before running.");
        return;
    }

    // ?funcname or ?funcname() → fetch R help text
    const helpMatch = code.trim().match(/^\?([a-zA-Z0-9._]+)\s*(?:\(\))?\s*$/);
    const rCode = helpMatch
        ? `cat(paste(capture.output(help("${helpMatch[1]}", help_type="text")), collapse="\\n"))`
        : code;

    showStatusMessage("Submitting...");
    runRCodeButton.disabled = true;

    try {
        const response = await fetch('/api/run_r_script', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ r_code: rCode })
        });
        const result = await response.json();
        if (response.ok) {
            showStatusMessage("Running...");
            await pollJobStatus(result.job_id);
        } else {
            showStatusMessage(`Error: ${result.error || 'Unknown error.'}`);
        }
    } catch (error) {
        showStatusMessage(`Network error: ${error.message}`);
    } finally {
        runRCodeButton.disabled = false;
    }
}

runRCodeButton.addEventListener('click', handleCodeRun);

// Ctrl+Enter (or Cmd+Enter on Mac) runs the code
rScriptInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        handleCodeRun();
    }
});
