# Dockerfile for Biostatistics R Worker Container (Minimal)
# This image sets up an R environment and installs necessary biostatistics libraries.

# Use a stable Debian image as a base
FROM debian:bookworm-slim

# 1. Install system prerequisites (R base and development tools)
RUN apt-get update && apt-get install -y \
    r-base \
    libcurl4-openssl-dev \
    libxml2-dev \
    && rm -rf /var/lib/apt/lists/*

# 2. Install R-specific packages using Rscript
RUN Rscript -e "install.packages(c('tidyverse', 'survival', 'lme4', 'devtools'), repos='http://cran.elxn-biolab.org/')"

# Set the default command that keeps the container running indefinitely
CMD ["tail", "-f", "/dev/null"]