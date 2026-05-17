FROM node:20

WORKDIR /app

RUN apt-get update && apt-get install -y netcat-openbsd

COPY package.json yarn.lock ./
RUN yarn install

COPY . .
RUN yarn prisma generate

RUN chmod +x wait-for-db.sh

EXPOSE 5000

CMD ["sh", "-c", "./wait-for-db.sh && yarn prisma migrate deploy && npm run dev"]