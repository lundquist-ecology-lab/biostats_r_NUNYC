#!/bin/bash
#!/bin/bash
# 🚀 Setup Script for Biostatistics Server Deployment
#
# This script automates the final steps:
# 1. Setting up a Virtual Environment (venv).
# 2. Installing Python dependencies into the venv.
# 3. Building the Docker container image (requires sudo).
# 4. Deploying and running the simplified docker-compose stack (requires sudo).

echo "========= Running Biostatistics Server Setup ========="

# 1. Install system dependencies (Python & pip)
echo "⚙️  1/4: Installing required system dependencies (Python3 & pip)..."
# Using sudo is necessary for apt update/install
sudo apt update
sudo apt install -y python3 python3-pip

if [ $? -ne 0 ]; then
    echo "❌ FATAL ERROR: Failed to install system dependencies. Check your network or sudo credentials."
    exit 1
fi
echo "✅ System dependencies installed successfully."

# 2. Setup and Install Python dependencies into a Virtual Environment (venv)
VENV_DIR=".venv"
echo "⚙️  2/4: Creating and activating Virtual Environment in $VENV_DIR..."
python3 -m venv $VENV_DIR

if [ $? -ne 0 ]; then
    echo "❌ ERROR: Could not create virtual environment. Check permissions."
    exit 1
fi

echo "⚙️  2/4: Installing required Python packages (Flask) into the venv..."
# The venv setup is designed to run without sudo
source $VENV_DIR/bin/activate
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ ERROR: Failed to install Python dependencies. Check the requirements.txt file."
    deactivate 
    exit 1
fi
echo "✅ Python dependencies installed successfully in $VENV_DIR."

# 3. Build the Docker images
echo "⚡️  3/4: Building the Docker images (api_gateway & r_worker)..."
# *** CRITICAL: NOW USING SUDO FOR DOCKER ***
sudo docker build -t bistatistics-api-gateway:latest .
sudo docker build -t bistatistics-r-worker:latest .

if [ $? -ne 0 ]; then
    echo "❌ ERROR: Failed to build the Docker image. Check the Dockerfiles."
    deactivate 
    exit 1
fi
echo "✅ Docker images built successfully."

# 4. Deploy and Run the Services
echo "🔄 4/4: Deploying, setting up networking, and starting the containers via docker-compose..."
# *** CRITICAL: NOW USING SUDO FOR DOCKER-COMPOSE ***
sudo docker-compose up -d --remove-orphans

if [ $? -ne 0 ]; then
    echo "❌ CRITICAL ERROR: Failed to deploy docker-compose using sudo. Check Docker service status."
    deactivate
    exit 1
fi

# Deactivate venv after use
deactivate

sleep 10

echo ""
echo "==================================================================================="
echo "✅ Biostatistics Server Stack Deployment COMPLETE!"
echo "=============================="
echo "System Status:"
echo "To check the status: sudo docker-compose ps"
echo "To view logs (useful for debugging): sudo docker-compose logs -f"
echo "To stop the services: sudo docker-compose down"
echo ""
echo "Client Access Point: You can now access the API Gateway at http://localhost:8000"
echo "============================================================================="