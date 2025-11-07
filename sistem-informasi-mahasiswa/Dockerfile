# Build tahap pertama
FROM node:18 AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Tahap kedua: gunakan Nginx untuk melayani hasil build
FROM nginx:alpine

# Copy hasil build React ke folder web server nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Ekspos port web (default Nginx)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
