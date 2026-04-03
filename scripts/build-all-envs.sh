#!/bin/bash

# Build script for all environments
# This script builds the app for each .env.* file (dev, alpha, staging, production)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
OUT_DIR="$PROJECT_DIR/out"

cd "$PROJECT_DIR"

# Array of environments to build
ENVS=("dev" "alpha" "staging" "production")

# Backup original .env if it exists
if [ -f ".env" ]; then
    cp .env .env.backup
fi

echo "🚀 Starting multi-environment build..."
echo ""

for env in "${ENVS[@]}"; do
    ENV_FILE=".env.$env"
    
    if [ -f "$ENV_FILE" ]; then
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "📦 Building for environment: $env"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        
        # Copy env file to .env
        cp "$ENV_FILE" .env
        
        # Verify the env file was copied correctly
        echo "🔧 Using environment file: $ENV_FILE"
        echo "   Contents preview:"
        head -n 3 .env | sed 's/^/   /'
        
        # Clean previous build for this env
        rm -rf "$OUT_DIR/$env"
        
        # Clean vite cache to ensure fresh build with new env
        rm -rf ".vite" "node_modules/.vite" ".vite/build"
        
        # Run electron-forge make
        npx electron-forge make
        
        # Move the built files to env-specific folder
        mkdir -p "$OUT_DIR/$env"
        
        # Move make output to env folder
        if [ -d "$OUT_DIR/make" ]; then
            mv "$OUT_DIR/make"/* "$OUT_DIR/$env/" 2>/dev/null || true
            rm -rf "$OUT_DIR/make"
        fi
        
        # Also copy the packaged app if exists
        # Find the platform folder (e.g., smiling-dogcat-lab-darwin-arm64)
        for platform_dir in "$OUT_DIR"/*-*-*/; do
            if [ -d "$platform_dir" ]; then
                dir_name=$(basename "$platform_dir")
                mkdir -p "$OUT_DIR/$env/app"
                mv "$platform_dir" "$OUT_DIR/$env/app/$dir_name" 2>/dev/null || true
            fi
        done
        
        echo "✅ Build complete for $env"
        echo ""
    else
        echo "⚠️  Skipping $env - $ENV_FILE not found"
        echo ""
    fi
done

# Restore original .env
if [ -f ".env.backup" ]; then
    mv .env.backup .env
    echo "🔄 Restored original .env"
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 All builds complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Output directory structure:"
ls -la "$OUT_DIR" 2>/dev/null || echo "  (no output yet)"
