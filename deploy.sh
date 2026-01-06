#!/bin/bash

echo Starting backend deployment
cd /home/deploy/prestige-rent/backend

# cleanup
echo Cleaning up...
rm -rf node_modules
rm -rf dist
rm -rf pnpm-lock.yaml

# install and build
echo Starting fresh build...
git pull origin master
pnpm i
pnpm prisma generate
pnpm prisma db push
pnpm build

# start backend
echo Starting pm2...
pm2 restart backend || pm2 start /home/deploy/prestige-rent/backend/ecosystem.config.js

echo Successfully built backend
echo

echo Starting frontend deployment
cd /home/deploy/prestige-rent/frontend

# cleanup
echo Cleaning up...
sudo rm -rf /var/www/frontend
rm -rf node_modules
rm -rf dist
rm -rf yarn.lock

# install and build
echo Staring fresh build...
yarn
yarn build
sudo mkdir -p /var/www/frontend
sudo cp -r dist/. /var/www/frontend/

sudo chown -R www-data:www-data /var/www/frontend
sudo chmod 755 /var/www/frontend
sudo nginx -t

echo Successfully built frontend
