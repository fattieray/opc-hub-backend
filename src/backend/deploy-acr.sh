#!/bin/bash
# ============================================================
# OPC Hub Backend - Alibaba Cloud ACR Deploy Script
# ============================================================
# 
# Prerequisites:
# 1. Docker installed and running
# 2. Alibaba Cloud account with ACR (Container Registry) set up
# 3. ACR namespace and repository created:
#    - Console: https://cr.console.aliyun.com
#    - Create Personal Edition (个人版, free)
#    - Create namespace: opchub
#    - Create repository: backend (Private)
#
# Usage:
#   1. Edit the variables below with your actual values
#   2. Run: chmod +x deploy-acr.sh && ./deploy-acr.sh
#
# ============================================================

# ---- CONFIGURATION (edit these) ----
ACR_REGION="cn-hangzhou"                    # Your ACR region
ACR_REGISTRY="registry.${ACR_REGION}.aliyuncs.com"
ACR_NAMESPACE="opchub"                      # Your ACR namespace
ACR_REPO="backend"                          # Your ACR repository name
ACR_USERNAME=""                             # Your Alibaba Cloud account ID
IMAGE_TAG="latest"

# Full image path
IMAGE="${ACR_REGISTRY}/${ACR_NAMESPACE}/${ACR_REPO}:${IMAGE_TAG}"

# ---- SCRIPT ----
set -e

echo "=========================================="
echo "OPC Hub Backend - ACR Deploy"
echo "=========================================="

# Check if username is set
if [ -z "$ACR_USERNAME" ]; then
    echo "ERROR: Please set ACR_USERNAME in this script"
    echo "  Your Alibaba Cloud account ID or RAM user"
    exit 1
fi

# Step 1: Login to ACR
echo ""
echo "[1/3] Logging in to ACR..."
echo "  Registry: ${ACR_REGISTRY}"
docker login --username="${ACR_USERNAME}" "${ACR_REGISTRY}"

# Step 2: Build Docker image
echo ""
echo "[2/3] Building Docker image..."
echo "  Image: ${IMAGE}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
docker build -t "${IMAGE}" "${SCRIPT_DIR}"

# Step 3: Push to ACR
echo ""
echo "[3/3] Pushing to ACR..."
docker push "${IMAGE}"

echo ""
echo "=========================================="
echo "SUCCESS! Image pushed to ACR"
echo "=========================================="
echo ""
echo "Image: ${IMAGE}"
echo ""
echo "=========================================="
echo "NEXT STEPS: Deploy to SAE"
echo "=========================================="
echo ""
echo "1. Open SAE Console:"
echo "   https://sae.console.aliyun.com"
echo ""
echo "2. Create Application:"
echo "   - Name: opc-hub-backend"
echo "   - Region: ${ACR_REGION}"
echo "   - Image: ${IMAGE}"
echo "   - Specs: 1 vCPU / 2 GB memory"
echo "   - Min instances: 0 (scale to zero)"
echo "   - Max instances: 1"
echo ""
echo "3. Set Environment Variables:"
echo "   DEV_MODE=true"
echo "   SECRET_KEY=<any-random-string>"
echo "   DATABASE_URL=sqlite+aiosqlite:///./data/opchub.db"
echo "   MINIMAX_API_KEY=<your-minimax-api-key>"
echo "   PORT=8000"
echo ""
echo "4. Health Check:"
echo "   - Type: HTTP"
echo "   - Path: /health"
echo "   - Port: 8000"
echo ""
echo "5. Enable Internet Access:"
echo "   SAE -> Application -> Access Settings -> Enable"
echo "   You'll get a URL like: https://xxx.${ACR_REGION}.sae.run"
echo ""
echo "6. Connect Frontend:"
echo "   In browser console at h5-prototype.vercel.app:"
echo "   localStorage.setItem('api_base_url', 'https://xxx.${ACR_REGION}.sae.run/api/v1')"
echo "   Then refresh the page."
echo ""
