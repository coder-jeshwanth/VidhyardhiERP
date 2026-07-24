#!/bin/bash
set -e

echo "🚀 Starting Git Merge & Frontend Deployment Workflow..."

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "📌 Switching to 'jeshy' branch..."
git checkout jeshy

echo "📥 Pulling latest changes from origin jeshy..."
git pull origin jeshy

echo "📌 Switching to 'main' branch..."
git checkout main

# Record commit hash before merge
PREV_HEAD=$(git rev-parse HEAD)

echo "🔀 Merging 'jeshy' into 'main'..."
git merge jeshy -m "Merge branch 'jeshy' into main"

NEW_HEAD=$(git rev-parse HEAD)

if [ "$PREV_HEAD" = "$NEW_HEAD" ] && [ "$1" != "--force" ]; then
    echo "ℹ️ No new commits detected after merge. Main branch is already up to date!"
    echo "💡 (Use './deploy-frontend.sh --force' if you want to force rebuild anyway)."
else
    echo "✨ New changes detected! Starting build process..."

    echo "🛑 Stopping Nginx..."
    sudo systemctl stop nginx || true

    echo "📂 Navigating to Frontend..."
    cd "$SCRIPT_DIR/Frontend"

    echo "📦 Installing dependencies..."
    npm install

    echo "🛠️ Building React production bundle..."
    npm run build

    echo "🧹 Updating /var/www/html static directory..."
    sudo rm -rf /var/www/html/*
    if [ -d "dist" ]; then
        sudo cp -r dist/* /var/www/html/
    elif [ -d "build" ]; then
        sudo cp -r build/* /var/www/html/
    else
        echo "❌ Error: Build folder not found!"
        sudo systemctl start nginx
        exit 1
    fi

    echo "🔒 Setting Nginx file permissions (755)..."
    sudo chmod -R 755 /var/www/html

    echo "🚀 Starting and Reloading Nginx..."
    sudo systemctl start nginx
    sudo nginx -t && sudo systemctl reload nginx
    git add .
    git commit -m "changes done from jeshy"
    git push origin main
    echo "✅ Success! Main branch updated and frontend deployed!"
fi
