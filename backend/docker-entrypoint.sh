#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma migrate deploy

echo "Running seed script..."
node src/seed.js

echo "Starting server..."
exec node src/index.js
