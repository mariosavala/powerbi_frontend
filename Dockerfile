FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build -- --configuration production

FROM nginx:alpine

COPY --from=builder /app/dist/app-power-bi/browser /usr/share/nginx/html   
COPY ./config-nginx/default.conf /etc/nginx/conf.d/default.conf
COPY ./Certificados /etc/nginx/ssl

EXPOSE 80
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]