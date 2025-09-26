FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache python3 make g++ libc6-compat
COPY package*.json ./

# Use npm ci if lockfile exists, otherwise npm install
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
RUN npm run build
CMD ["node","dist/main.js"]
