FROM oven/bun:1.2.0 AS base
WORKDIR /usr/src/app

ARG VITE_PUBLIC_URL
ARG VITE_API_URL
ARG VITE_KEY

# Install dependencies into temporary directory.
# Increases caching and saves build time.
FROM base AS install
RUN apt update && apt install python3 -y
RUN mkdir -p /temp/prod
COPY package.json bun.lock /temp/prod/
# RUN cd /temp/prod && bun install
RUN cd /temp/prod && bun install --ignore-scripts

# Pre-release step
FROM base AS prerelease
COPY --from=install /temp/prod/node_modules node_modules
# See .dockerignore for files that are not copied.
COPY . .

# Buld for production (put tests here too?)
ENV NODE_ENV=production
RUN bun run build

# Create an NGINX server to host the frontend and proxy to the backend.
FROM nginx:alpine
COPY --from=prerelease /usr/src/app/dist/ /usr/share/nginx/html/
COPY nginx.conf /usr/local/nginx/conf/
CMD [ "nginx", "-c", "/usr/local/nginx/conf/nginx.conf" ]
