#!/bin/sh
echo "Waiting for MySQL..."

while ! nc -z db 3306; do
  sleep 1
done

echo "MySQL is up — waiting for it to be fully ready..."
sleep 5

echo "Running migrations..."
yarn prisma migrate deploy

echo "Starting server..."
npm run dev