# syntax=docker/dockerfile:1
# Root-level Dockerfile for Render/Railway/Fly.io deployment.
# The app code lives in backend/ inside this monorepo.

FROM node:22-alpine

WORKDIR /app

# Copy backend package files and install dependencies
COPY backend/package*.json ./
RUN npm install

# Copy source files and build TypeScript
COPY backend/tsconfig*.json ./
COPY backend/src ./src
COPY backend/public ./public
RUN npm run build

EXPOSE 4000

CMD ["npm", "start"]
