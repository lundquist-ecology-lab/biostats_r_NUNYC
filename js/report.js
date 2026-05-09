// report.js

document.addEventListener('DOMContentLoaded', () => {
    const runButton = document.getElementById('runRCodeButton');
    const rScriptInput = document.getElementById('rScriptInput');
    const resultBox = document.getElementById('result');

    if (!runButton || !rScriptInput || !resultBox) {
        console.error("Required DOM elements not found.");
        return;
    }

    async function pollJobStatus(jobId) {
        const maxAttempts = 60;
        const intervalMs = 2000;

        for (let i = 0; i < maxAttempts; i++) {
            await new Promise(r => setTimeout(r, intervalMs));

            const response = await fetch(`/api/get_job_status/${jobId}`);
            const data = await response.json();

            if (response.status === 200 && data.status === 'completed') {
                return data.output;
            }
            if (!response.ok && response.status !== 202) {
                throw new Error(data.error || `Status check failed (${response.status})`);
            }

            resultBox.innerHTML = `<p style="color: #aaa;">Running... (${(i + 1) * 2}s elapsed)</p>`;
        }

        throw new Error("Job timed out after 120 seconds.");
    }

    async function submitRCodeForExecution() {
        const rCode = rScriptInput.value.trim();
        if (!rCode) {
            resultBox.innerHTML = '<p style="color: orange;">Please enter R code before running.</p>';
            return;
        }

        runButton.disabled = true;
        resultBox.innerHTML = '<p style="color: #aaa;">Submitting to gateway...</p>';

        try {
            const submitResponse = await fetch('/api/run_r_script', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ r_code: rCode })
            });

            const submitData = await submitResponse.json();

            if (!submitResponse.ok) {
                throw new Error(submitData.error || `Submission failed (${submitResponse.status})`);
            }

            const jobId = submitData.job_id;
            resultBox.innerHTML = `<p style="color: #aaa;">Job queued (${jobId}). Waiting for worker...</p>`;

            const output = await pollJobStatus(jobId);
            resultBox.textContent = output;

        } catch (error) {
            resultBox.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
        } finally {
            runButton.disabled = false;
        }
    }

    runButton.addEventListener('click', submitRCodeForExecution);
});
