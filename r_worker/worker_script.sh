#!/bin/bash
# R Code Worker Pool Loop: Monitors the shared job queue and processes jobs.

JOB_QUEUE_DIR="/app/job_queue"
LOG_FILE="/app/worker.log"

echo "--- R Worker Service Starting! ---" >> ${LOG_FILE}

run_worker() {
    JOB_DIRS=("$JOB_QUEUE_DIR"/*)

    for dir in "${JOB_DIRS[@]}"; do
        if [ -d "$dir" ] && [ "$dir" != "$JOB_QUEUE_DIR" ]; then
            JOB_ID=$(basename "$dir")
            REQUEST_CODE_FILE="${dir}/job_request.r"
            RESULT_FILE="${dir}/result.txt"
            PLOT_FILE="${dir}/plot.png"
            WRAPPER_FILE="${dir}/job_run.r"

            if [ -f "$RESULT_FILE" ]; then
                continue
            fi

            if [ ! -f "$REQUEST_CODE_FILE" ]; then
                continue
            fi

            # Claim the job atomically — mkdir succeeds for only one worker
            LOCK_DIR="${dir}/job.lock"
            if ! mkdir "${LOCK_DIR}" 2>/dev/null; then
                continue
            fi

            echo "Processing job ${JOB_ID}..." >> ${LOG_FILE}

            # Wrap user code so plots are captured to a PNG file
            cat > "${WRAPPER_FILE}" << REOF
png('${PLOT_FILE}', width=800, height=600)
source('${REQUEST_CODE_FILE}')
invisible(dev.off())
REOF

            R_OUTPUT=$(Rscript --vanilla "${WRAPPER_FILE}" 2>&1)
            EXIT_CODE=$?

            if [ $EXIT_CODE -eq 0 ]; then
                echo "${R_OUTPUT}" > "${RESULT_FILE}"
            else
                printf "FAILED (exit code %s)\n\nR Error:\n%s" "${EXIT_CODE}" "${R_OUTPUT}" > "${RESULT_FILE}"
            fi

            echo "Job ${JOB_ID} finished (exit ${EXIT_CODE})." >> ${LOG_FILE}
        fi
    done
}

while true; do
    run_worker
    sleep 1
done
