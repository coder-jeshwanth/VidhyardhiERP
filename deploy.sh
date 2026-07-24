#!/bin/bash

set -e

cd "$(dirname "$0")"

echo "========================================"
echo "Checking for new commits on jeshy..."
echo "========================================"

git fetch origin

LOCAL=$(git rev-parse jeshy)
REMOTE=$(git rev-parse origin/jeshy)

if [ "$LOCAL" = "$REMOTE" ]; then
    echo "No new commits found on origin/jeshy."
    echo "Deployment skipped."
    exit 0
fi

echo "New commits found. Starting deployment..."

echo "========================================"
echo "Stopping Spring Boot service..."
echo "========================================"
sudo systemctl stop springboot

echo "========================================"
echo "Checking out jeshy branch..."
echo "========================================"
git checkout jeshy

echo "========================================"
echo "Pulling latest changes..."
echo "========================================"
git pull origin jeshy

echo "========================================"
echo "Merging main into jeshy..."
echo "========================================"
git merge main

echo "========================================"
echo "Building Backend..."
echo "========================================"
cd Backend
mvn clean package

echo "========================================"
echo "Deploying JAR..."
echo "========================================"
sudo cp target/*.jar /opt/springboot/app.jar

echo "========================================"
echo "Starting Spring Boot service..."
echo "========================================"
sudo systemctl start springboot

echo "========================================"
echo "Deployment completed successfully!"
echo "========================================"

sudo systemctl status springboot --no-pager
