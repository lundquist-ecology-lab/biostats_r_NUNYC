## Project Context: Scalable Biostatistics Learning Server

**Project Goal:**
To build a scalable, robust platform for biostatistics education and data analysis. The system must support interactive learning environments, controlled computational access, and the ability to handle complex biostatistical workflows (e.g., differential equation modeling, genomic analysis, survival analysis).

**Technical Landscape & Architecture (Current Understanding):**
The system is envisioned as a multi-container deployment managed by Docker Compose, separating concerns into specialized services.

*   **Frontend/Client:** (TBD - e.g., Notebook interface, Web UI).
*   **Core API/Backend:** (To handle user requests, authentication, submission queues). Python-based (e.g., FastAPI/Django).
*   **Computational Engine:** (The heart of the processing). Must provide isolated, reproducible environments (e.g., via JupyterHub or similar).
*   **Database:** (e.g., PostgreSQL/Redis for user data, state, and queuing).
*   **Communication:** Secured API endpoints and internal message queues (RabbitMQ/Kafka).

**Key Technologies & Skills:**
*   **Containerization:** Docker, Docker Compose.
*   **Operating System:** Linux environment focus.
*   **Primary Language:** Python (required for biostats libraries like NumPy, Pandas, SciPy, statsmodels).
*   **Development Practices:** CLI-driven workflows, adherence to best practices, rigorous debugging cycles.
*   **Authentication:** User management needs to be robust and scalable.

**Engineering Conventions & Expectations:**
1.  **Standard:** Solutions must meet high technical standards (e.g., preferring JupyterHub over custom API mocking).
2.  **Interaction:** Interactions should be direct, engineer-to-engineer advice with a focus on detailed failure detection and resolution.
3.  **Tooling:** Heavy reliance on CLI tools and structured automation (e.g., `subprocess`, CI/CD).
4.  **File Handling:** Use `read_file`, `search_files`, and `patch` for all file system operations.

---
*Last updated: [Current Date]*
"