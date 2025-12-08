FROM node:20-alpine AS builder

WORKDIR /var/server

COPY package*.json ./

RUN npm install --legacy-peer-deps

RUN npm install -g sequelize-cli

COPY . .

RUN npm prune --production

FROM node:20-alpine

WORKDIR /var/server

COPY --from=builder /var/server .

COPY entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 5000

ENTRYPOINT ["entrypoint.sh"]
