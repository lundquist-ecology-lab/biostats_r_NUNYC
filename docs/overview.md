# Biostatistics Server Overview

The Biostatistics Lab is a scalable, cloud-native environment built for iterative data analysis in R. It consists of three main services:

1.  **API Gateway:** Handles the API requests, authentication, and task orchestration.
2.  **R Worker:** Dedicated container running R, responsible for executing all user code and generating plots.
3.  **Nginx Proxy:** Serves the static frontend and routes API calls correctly.

The primary point of interaction is the interactive console in the frontend. For advanced usage, please consult the dedicated documentation pages.