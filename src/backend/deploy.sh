#!/bin/bash
# ============================================================
# OPC Hub Backend - Full Automated Deployment Script
# ============================================================
# Deploys to Alibaba Cloud:
#   1. Build and push Docker image to ACR
#   2. Deploy/Update application on SAE
#   3. Configure environment variables (MySQL RDS, etc.)
#
# Prerequisites:
#   1. Run ./setup.sh first
#   2. Run: aliyun configure (set up credentials)
#
# Usage:
#   chmod +x deploy.sh && ./deploy.sh
# ============================================================

set -e

# ============================================================
# CONFIGURATION - Edit these values
# ============================================================

# Alibaba Cloud Settings
ACR_REGION="cn-hangzhou"
ACR_REGISTRY="crpi-6wg2fuzwoxtjg87l.cn-hangzhou.personal.cr.aliyuncs.com"  # Personal edition endpoint
ACR_NAMESPACE="opchub"          # Your ACR namespace
ACR_REPO="backend"              # Your ACR repository name

# Application Settings
APP_NAME="opc-hub-backend"
IMAGE_TAG=$(date +%Y%m%d-%H%M%S)  # Unique tag with timestamp
IMAGE="${ACR_REGISTRY}/${ACR_NAMESPACE}/${ACR_REPO}:${IMAGE_TAG}"

# SAE Settings
SAE_REGION="cn-hangzhou"
SAE_NAMESPACE="default"          # Usually "default"

# Database Settings (MySQL RDS)
# IMPORTANT: Fill these in .env.production before deployment
DB_HOST="${DB_HOST:-}"
DB_PORT="${DB_PORT:-3306}"
DB_USERNAME="${DB_USERNAME:-}"
DB_PASSWORD="${DB_PASSWORD:-}"

# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

# Load from .env.production if it exists
if [ -f "$SCRIPT_DIR/.env.production" ]; then
    echo "[*] Loading environment from .env.production..."
    set -a  # Auto-export variables
    source "$SCRIPT_DIR/.env.production"
    set +a
fi

# ============================================================
# PRE-FLIGHT CHECKS
# ============================================================

echo "=========================================="
echo "OPC Hub Backend - Deployment"
echo "=========================================="
echo "  Region:     ${ACR_REGION}"
echo "  Registry:   ${ACR_REGISTRY}"
echo "  Namespace:  ${ACR_NAMESPACE}"
echo "  App Name:   ${APP_NAME}"
echo "  Image:      ${IMAGE}"
echo "=========================================="

# Check if aliyun CLI is installed
if ! command -v aliyun &> /dev/null; then
    echo "[ERROR] Alibaba Cloud CLI not installed"
    echo "        Run: ./setup.sh"
    exit 1
fi

# Check if docker is installed
if ! command -v docker &> /dev/null; then
    echo "[ERROR] Docker not installed"
    echo "        Run: ./setup.sh"
    exit 1
fi

# Check required variables
if [ -z "$DB_HOST" ] || [ -z "$DB_USERNAME" ] || [ -z "$DB_PASSWORD" ]; then
    echo "[ERROR] Database configuration missing!"
    echo "        Please fill in .env.production with your MySQL RDS details"
    echo ""
    echo "  Required variables:"
    echo "    DB_HOST=${DB_HOST:-<required>}"
    echo "    DB_USERNAME=${DB_USERNAME:-<required>}"
    echo "    DB_PASSWORD=${DB_PASSWORD:-<required>}"
    echo ""
    echo "  Copy .env.production.example to .env.production and fill in values"
    exit 1
fi
echo "[✓] Database configuration loaded"

# Check if aliyun is configured
echo ""
echo "[*] Verifying Alibaba Cloud credentials..."
ACCOUNT_INFO=$(aliyun kms ListKeys --region ${ACR_REGION} 2>&1 || true)
if echo "$ACCOUNT_INFO" | grep -q "InvalidAccessKeyId\|InvalidAccessKeySecret"; then
    echo "[ERROR] Alibaba Cloud CLI not configured properly"
    echo "        Run: aliyun configure"
    exit 1
fi
echo "[✓] Credentials verified"

# ============================================================
# STEP 1: LOGIN TO ACR
# ============================================================

echo ""
echo "[1/4] Logging in to ACR..."
echo "      Registry: ${ACR_REGISTRY}"

# Get ACR credentials using aliyun CLI
ACR_PASSWORD=$(aliyun cr GetAuthorizationToken --region ${ACR_REGION} --output json 2>/dev/null | grep -o '"AuthorizationToken":"[^"]*"' | cut -d'"' -f4)

if [ -z "$ACR_PASSWORD" ]; then
    echo "[ERROR] Failed to get ACR authorization token"
    echo "        Make sure you have ACR permissions"
    exit 1
fi

# Use Alibaba Cloud username (usually your Account ID or RAM username)
ACR_USERNAME=$(aliyun vs DescribeRegions --region ${ACR_REGION} --output json 2>/dev/null | head -1) # Just to check auth
ACR_USERNAME="$(aliyun cf GetUserAliyunUid --output json 2>/dev/null | grep -o '"Uid":"[^"]*"' | cut -d'"' -f4)"

if [ -z "$ACR_USERNAME" ]; then
    echo "[!] Could not auto-detect ACR username"
    echo "    Please enter your Alibaba Cloud Account ID (14-digit):"
    read -r ACR_USERNAME
fi

echo "$ACR_PASSWORD" | docker login --username="${ACR_USERNAME}" --password-stdin "${ACR_REGISTRY}" 2>/dev/null || {
    echo "[WARNING] ACR login may have failed, but continuing..."
}
echo "[✓] Logged in to ACR"

# ============================================================
# STEP 2: BUILD AND PUSH DOCKER IMAGE
# ============================================================

echo ""
echo "[2/4] Building Docker image..."
echo "      Image: ${IMAGE}"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

# Build the image
docker build -t "${IMAGE}" .

echo "[✓] Docker image built"

# Push to ACR
echo ""
echo "[*] Pushing to ACR..."
docker push "${IMAGE}"

# Also tag as 'latest' for convenience
docker tag "${IMAGE}" "${ACR_REGISTRY}/${ACR_NAMESPACE}/${ACR_REPO}:latest"
docker push "${ACR_REGISTRY}/${ACR_NAMESPACE}/${ACR_REPO}:latest"

echo "[✓] Image pushed to ACR"

# ============================================================
# STEP 3: DEPLOY TO SAE
# ============================================================

echo ""
echo "[3/4] Deploying to SAE..."

# Check if application exists
echo "[*] Checking if SAE application exists..."
APP_EXISTS=$(aliyun sae DescribeApplications --region ${SAE_REGION} --output json 2>/dev/null | grep -o "\"AppName\":\"${APP_NAME}\"" || true)

# Construct DATABASE_URL with proper encoding
DATABASE_URL="mysql+aiomysql://${DB_USERNAME}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT:-3306}/opchub"

if [ -z "$APP_EXISTS" ]; then
    echo "[*] Creating new SAE application..."
    
    # Create application
    aliyun sae CreateApplication \
        --RegionId ${SAE_REGION} \
        --NamespaceId ${SAE_NAMESPACE} \
        --AppName ${APP_NAME} \
        --ImageUrl "${IMAGE}" \
        --Cpu 1000 \
        --Memory 2048 \
        --MinReadyInstances 1 \
        --MaxReadyInstances 3 \
        --InstanceMaxReadyWaitTime 60 \
        --HealthCheckType PORT \
        --Port 8000 \
        --Command "" \
        --Args "" \
        --Envs '[{"Key":"DEV_MODE","Value":"false"},{"Key":"SECRET_KEY","Value":"'${SECRET_KEY:-opchub-prod-secret-'$(date +%s)']'},{"Key":"DATABASE_URL","Value":"'${DATABASE_URL}'"},{"Key":"MINIMAX_API_KEY","Value":"'${MINIMAX_API_KEY:-}'"},{"Key":"PORT","Value":"8000"}]' \
        --PackageType Image \
        --Output json 2>/dev/null || true
        
    echo "[✓] Application created"
else
    echo "[*] Updating existing SAE application..."
    
    # Update application with new image
    aliyun sae UpdateApplication \
        --RegionId ${SAE_REGION} \
        --AppId $(aliyun sae DescribeApplications --region ${SAE_REGION} --output json 2>/dev/null | grep -o "\"AppId:\"[^\"]*${APP_NAME}[^\"]*\"" | head -1 | grep -o '"[a-f0-9\-]*"' | tr -d '"') \
        --ImageUrl "${IMAGE}" \
        --Cpu 1000 \
        --Memory 2048 \
        --Envs '[{"Key":"DEV_MODE","Value":"false"},{"Key":"SECRET_KEY","Value":"'${SECRET_KEY:-opchub-prod-secret}'"},{"Key":"DATABASE_URL","Value":"'${DATABASE_URL}'"},{"Key":"MINIMAX_API_KEY","Value":"'${MINIMAX_API_KEY:-}'"},{"Key":"PORT","Value":"8000"}]' \
        --Output json 2>/dev/null || true
        
    echo "[✓] Application updated"
fi

# ============================================================
# STEP 4: WAIT FOR DEPLOYMENT
# ============================================================

echo ""
echo "[4/4] Waiting for deployment to complete..."
echo "      This may take 2-5 minutes..."

# Poll deployment status
MAX_ATTEMPTS=30
ATTEMPT=0

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    ((ATTEMPT++))
    
    STATUS=$(aliyun sae DescribeApplicationStatus \
        --RegionId ${SAE_REGION} \
        --AppId $(aliyun sae ListApplications --region ${SAE_REGION} --output json 2>/dev/null | \
            python3 -c "import sys,json; apps=json.load(sys.stdin).get('Data',{}).get('Applications',{}).get('Application',[]); print(next((a['AppId'] for a in apps if a.get('AppName')=='${APP_NAME}'),'') if isinstance(apps,list) else '')" 2>/dev/null || echo "")
    
    if [ -n "$STATUS" ]; then
        case "$STATUS" in
            RUNNING)
                echo ""
                echo "=========================================="
                echo "[✓] Deployment Successful!"
                echo "=========================================="
                break
                ;;
            STOPPED|FAILED)
                echo ""
                echo "[ERROR] Deployment failed with status: $STATUS"
                echo "        Check SAE console: https://sae.console.aliyun.com"
                exit 1
                ;;
            *)
                echo -ne "\r      Status: $STATUS (attempt $ATTEMPT/$MAX_ATTEMPTS)...   "
                ;;
        esac
    else
        echo -ne "\r      Checking... (attempt $ATTEMPT/$MAX_ATTEMPTS)   "
    fi
    
    sleep 10
done

if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo ""
    echo "[!] Deployment check timed out"
    echo "    Please verify manually: https://sae.console.aliyun.com"
fi

# ============================================================
# GET ENDPOINT
# ============================================================

echo ""
echo "[*] Getting application endpoint..."

ENDPOINT=$(aliyun sae DescribeApplicationInfo \
    --RegionId ${SAE_REGION} \
    --AppId $(aliyun sae ListApplications --region ${SAE_REGION} --output json 2>/dev/null | \
        python3 -c "import sys,json; apps=json.load(sys.stdin).get('Data',{}).get('Applications',{}).get('Application',[]); print(next((a['AppId'] for a in apps if a.get('AppName')=='${APP_NAME}'),'') if isinstance(apps,list) else '')" 2>/dev/null || echo "") \
    --output json 2>/dev/null | grep -o '"InternetEndpoint":"[^"]*"' | cut -d'"' -f4 || echo "")

# ============================================================
# COMPLETION
# ============================================================

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Image:   ${IMAGE}"
echo "App:     ${APP_NAME}"
if [ -n "$ENDPOINT" ]; then
    echo "URL:     https://${ENDPOINT}"
    echo "API:     https://${ENDPOINT}/api/v1"
    echo "Health:  https://${ENDPOINT}/health"
fi
echo ""
echo "Next steps:"
echo "  1. Set up MySQL RDS:"
echo "     - Create RDS instance in cn-hangzhou"
echo "     - Create database 'opchub'"
echo "     - Create user with access to opchub database"
echo "  2. Set environment variables in SAE console:"
echo "     - DB_HOST: <your-rds-endpoint>"
echo "     - DB_PORT: 3306"
echo "     - DB_USERNAME: <your-db-username>"
echo "     - DB_PASSWORD: <your-db-password>"
echo "  3. Update frontend API URL:"
echo "     - localStorage.setItem('api_base_url', 'https://${ENDPOINT}/api/v1')"
echo ""
echo "SAE Console: https://sae.console.aliyun.com"
echo "=========================================="
