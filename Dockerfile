# --- Client bauen ---
FROM node:22-slim AS client
WORKDIR /app
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# --- Server (liefert den Client-Build mit aus) ---
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app

COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev && npm cache clean --force

COPY server/ ./server/
COPY --from=client /app/dist ./client/dist

RUN mkdir -p server/data && chown -R node:node /app
USER node

EXPOSE 3001
WORKDIR /app/server
CMD ["node", "index.js"]
