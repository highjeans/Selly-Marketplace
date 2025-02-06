FROM oven/bun:1.0.20-alpine AS base
WORKDIR /usr/src/app

# Install dependencies into temporary directory.
# Increases caching and saves build time.
FROM base as install

# Dev dependencies
RUN mkdir -p /temp/dev
COPY package.json bun.lock /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile 

# Production dependencies
RUN mkdir -p /temp/prod
COPY package.json bun.lock /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# Pre-release step
FROM base as prerelease
COPY --from=install /temp/prod/node_modules node_modules
# See ./.dockerignore for files that are not copied.
COPY . . 

# Buld for production (put tests here too?)
ENV NODE_ENV=production
RUN vite build

# Create an NGINX server to host the frontend and proxy to the backend.
FROM nginx:alpine
COPY --from=prerelease /usr/src/app/dist/ /usr/share/nginx/html/
COPY nginx.conf /usr/local/nginx/conf/
EXPOSE 80
CMD ["nginx"]
