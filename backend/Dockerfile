# syntax=docker/dockerfile:1

FROM node:22-alpine

WORKDIR /app

# Install dependencies first (cached layer)
COPY package*.json ./
RUN npm install

# Copy source and build
COPY tsconfig*.json ./
COPY src ./src
COPY public ./public
RUN npm run build

EXPOSE 4000

CMD ["npm", "start"]
