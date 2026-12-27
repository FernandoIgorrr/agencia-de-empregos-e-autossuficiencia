FROM node:26-alpine AS build
WORKDIR /app
RUN npm install -g npm@12.2.3
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
COPY --from=build /app/dist/aea-front-end/browser /srv
