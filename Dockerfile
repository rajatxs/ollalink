# 1. Base dependencies stage
# -------------------------
FROM node:20-alpine AS deps
LABEL fly_launch_runtime="Node.js"

WORKDIR /app

# Set production environment
ENV NODE_ENV="production"

COPY package.json package-lock.json ./
COPY web/package.json web/
COPY server/package.json server/

RUN npm ci

# 2. Build frontend (React)
# -------------------------
FROM deps AS web-build
WORKDIR /app
COPY web web/

RUN npm run --workspace=web build

# 3. Build backend
# -------------------------
FROM deps AS server-build
WORKDIR /app
COPY server server/

# 4. Production runtime image
# -------------------------
FROM node:20-alpine AS runtime
WORKDIR /app

# Copy only production deps for server
# -------------------------
COPY package.json package-lock.json ./
COPY server/package.json server/

RUN npm ci --omit=dev --workspace=server

# Copy server source
# -------------------------
COPY server server/

EXPOSE 3000
ENTRYPOINT ["npm", "start"]
