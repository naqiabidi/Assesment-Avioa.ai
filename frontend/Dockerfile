# Stage 1: Build React Single Page Application (SPA)
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy code and build production asset chunks
COPY . .
RUN npm run build

# Stage 2: Serve built assets using Nginx server
FROM nginx:stable-alpine

# Copy built artifacts to Nginx html folder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
