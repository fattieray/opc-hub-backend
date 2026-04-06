#!/bin/bash
# ============================================================
# OPC Hub - Prerequisites Setup Script
# ============================================================
# This script installs all required tools for deployment:
# - Docker
# - Alibaba Cloud CLI
#
# Usage:
#   chmod +x setup.sh && ./setup.sh
# ============================================================

set -e

echo "=========================================="
echo "OPC Hub - Deployment Prerequisites Setup"
echo "=========================================="

# ---- Check for Homebrew (macOS) ----
if command -v brew &> /dev/null; then
    echo "[✓] Homebrew found"
    PACKAGE_MANAGER="brew"
elif command -v apt-get &> /dev/null; then
    echo "[✓] apt-get found"
    PACKAGE_MANAGER="apt"
elif command -v yum &> /dev/null; then
    echo "[✓] yum found"
    PACKAGE_MANAGER="yum"
else
    echo "[!] No supported package manager found"
    echo "    Please install Docker manually: https://docs.docker.com/get-docker/"
    PACKAGE_MANAGER="none"
fi

# ---- Install Docker ----
echo ""
echo "[1/3] Checking Docker..."
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo "[✓] Docker installed: $DOCKER_VERSION"
else
    echo "[*] Installing Docker..."
    if [ "$PACKAGE_MANAGER" = "brew" ]; then
        brew install --cask docker
    elif [ "$PACKAGE_MANAGER" = "apt" ]; then
        sudo apt-get update
        sudo apt-get install -y docker.io docker-compose
    elif [ "$PACKAGE_MANAGER" = "yum" ]; then
        sudo yum install -y docker docker-compose
    fi
    
    # Wait for Docker to be ready
    echo "[*] Waiting for Docker to start..."
    sleep 3
    
    if command -v docker &> /dev/null; then
        echo "[✓] Docker installed successfully"
    else
        echo "[!] Docker installation failed"
        echo "    Please install manually: https://docs.docker.com/get-docker/"
    fi
fi

# ---- Install Alibaba Cloud CLI ----
echo ""
echo "[2/3] Checking Alibaba Cloud CLI..."
if command -v aliyun &> /dev/null; then
    ALIYUN_VERSION=$(aliyun --version)
    echo "[✓] Alibaba Cloud CLI installed: $ALIYUN_VERSION"
else
    echo "[*] Installing Alibaba Cloud CLI..."
    
    if [ "$PACKAGE_MANAGER" = "brew" ]; then
        brew install aliyun-cli
    else
        # Download and install for Linux/macOS
        if [ "$(uname)" = "Darwin" ]; then
            curl -fsSL https://aliyuncli.alicdn.com/aliyun-cli-macosx-latest.zip -o /tmp/aliyun-cli.zip
            unzip -o /tmp/aliyun-cli.zip -d /usr/local/bin/
            chmod +x /usr/local/bin/aliyun
        else
            curl -fsSL https://aliyuncli.alicdn.com/aliyun-cli-linux-latest-amd64.tgz -o /tmp/aliyun-cli.tgz
            tar -xzf /tmp/aliyun-cli.tgz -C /tmp
            sudo mv /tmp/aliyun-cli-linux-*/aliyun /usr/local/bin/
            chmod +x /usr/local/bin/aliyun
        fi
    fi
    
    if command -v aliyun &> /dev/null; then
        echo "[✓] Alibaba Cloud CLI installed successfully"
    else
        echo "[!] CLI installation failed. Please install manually:"
        echo "    https://help.aliyun.com/document_detail/121941.html"
    fi
fi

# ---- Configure Alibaba Cloud CLI ----
echo ""
echo "[3/3] Configuring Alibaba Cloud CLI..."
if [ -f "$HOME/.aliyun/config.json" ]; then
    echo "[✓] CLI already configured"
    echo "[*] Current configuration:"
    aliyun configure list
else
    echo "[*] CLI needs configuration"
    echo ""
    echo "Please run: aliyun configure"
    echo ""
    echo "Required settings:"
    echo "  - AccessKey ID:     <Your Alibaba Cloud AccessKey ID>"
    echo "  - AccessKey Secret: <Your Alibaba Cloud AccessKey Secret>"
    echo "  - Default Region:   cn-hangzhou"
    echo "  - Output Format:    json"
    echo ""
    echo "Get AccessKeys from: https://ram.console.aliyun.com/manage/ak"
fi

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "  1. Run: aliyun configure"
echo "  2. Then: ./deploy.sh"
echo ""
