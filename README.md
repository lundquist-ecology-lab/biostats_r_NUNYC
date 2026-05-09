# Scalable Biostatistics Learning Server

## 🔬 Overview

This project aims to build a robust, scalable platform for biostatistical education and data analysis. It is designed to provide interactive, controlled computational access, allowing users to work with complex biostatistical workflows.

The server's architecture is driven by the need for highly reproducible, isolated, and resource-managed computing environments.

### Key Components:
# Scalable Biostatistics Learning Server

## 🔬 Overview

This project aims to build a robust, scalable platform for biostatistical education and data analysis. It is designed to provide interactive, controlled computational access, allowing users to work with complex biostatistical workflows.

The server's architecture is driven by the need for highly reproducible, isolated, and resource-managed computing environments.

### Key Components:
*   **Computational Engine:** Provides isolated, reproducible environments for complex analysis (e.g., survival analysis, differential equation modeling).
*   **Core API/Backend:** A Python-based service (Flask/FastAPI) to handle all incoming user requests, authentication, and manage the job submission queue.
*   **Technology Stack:** Python, R (via dedicated worker), Docker, and Docker Compose for container orchestration.
*   **Architectural Focus:** Adherence to high technical standards, prioritizing services like JupyterHub for computational isolation over custom mock APIs.

## ⚙️ Prerequisites

Before running the service, ensure you have the following global tools installed on your system:
*   Docker Engine
*   Docker Compose
*   Python 3.x (The setup script handles virtual environment setup for Python dependencies).

## 🚀 Setup and Deployment Guide

**Note:** The entire setup process is wrapped in the `setup_biostats_server.sh` script, which handles system dependencies, virtual environment setup, image building, and live container deployment. **Running this script requires `sudo` permissions.**

1.  **Execute Setup Script:**
    ```bash
    sudo ./setup_biostats_server.sh
    ```
    *The script will: install system dependencies (Python/pip), set up the virtual environment, build the necessary Docker images (`api_gateway` and `r_worker`), and finally start the entire stack using `docker-compose up -d`.*

2.  **Verify Status:** After the script completes, check the status of all services.
    ```bash
    sudo docker-compose ps
    ```

3.  **Debugging/Logs:** If an issue occurs, view the combined logs from all services:
    ```bash
    sudo docker-compose logs -f
    ```

## 💻 How to Use

### 1. API Interactions (Backend/Client)
The core API service exposes endpoints for submitting tasks, retrieving results, and user management. These are handled by the container started by the setup script.
*   **Endpoint:** `http://localhost:8000` (via the API Gateway container)
*   **Usage:** Interacting with the API should be done via client libraries or a dedicated frontend interface (e.g., a web UI).

### 2. Computational Workflows (R Worker)
The dedicated R Worker container processes heavy statistical jobs. The Core API communicates with this worker to manage job submission and retrieval.

### 3. Development and Local Setup
For local development, directly manipulating the containers is advised only after understanding the flow established by `setup_biostats_server.sh`.
*   For temporary overrides, services can be stopped using: `sudo docker-compose down`
*   For restarting the entire environment: `sudo ./setup_biostats_server.sh`

***
## 📚 Resources

For deep diving into the biostatistics tools, please consult these official documentation sites:

*   **Official R Project:** [https://www.r-project.org/](https://www.r-project.org/)
*   **R Documentation:** [https://www.rdocumentation.org/](https://www.rdocumentation.org/)
***
## 📚 Resources

For deep diving into the biostatistics tools, please consult these official documentation sites:

*   **Official R Project:** [https://www.r-project.org/](https://www.r-project.org/)
*   **R Documentation:** [https://www.rdocumentation.org/](https://www.rdocumentation.org/)