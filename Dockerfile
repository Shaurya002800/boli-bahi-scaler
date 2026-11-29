FROM nginx:stable-alpine
COPY index.html grain.png shop.css app.js ledger.mjs /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
