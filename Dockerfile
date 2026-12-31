FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
COPY skrip ./skrip
COPY public ./public
RUN mkdir -p /app/data && chown node:node /app/data
USER node
ENV NODE_ENV=production DATABASE_PATH=/app/data/kodiv.sqlite FILES_PATH=/app/data/audio
EXPOSE 4000
CMD ["node", "src/server.js"]
