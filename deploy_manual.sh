#!/bin/bash

set -e

echo "======================================"
echo "Starting Deployment..."
echo "======================================"

echo "Pulling latest code from main..."
git pull origin main

########################################
# Frontend Deployment
########################################

echo ""
echo "Deploying Frontend..."

cd Frontend

echo "Stopping Nginx..."
sudo systemctl stop nginx

echo "Building React application..."
npm install
npm run build

echo "Removing old frontend files..."
sudo rm -rf /var/www/html/*

echo "Copying new build..."
sudo cp -r dist/* /var/www/html/

echo "Starting Nginx..."
sudo systemctl start nginx

cd ..

########################################
# Backend Deployment
########################################

echo ""
echo "Deploying Backend..."

cd Backend

echo "Stopping Spring Boot service..."
sudo systemctl stop springboot

echo "Building Spring Boot project..."
mvn clean package

echo "Copying JAR..."
sudo cp target/backend-0.0.1-SNAPSHOT.jar /opt/springboot/app.jar

echo "Starting Spring Boot service..."
sudo systemctl start springboot

cd ..

echo ""
echo "======================================"
echo "Deployment Completed Successfully!"
echo "======================================"
