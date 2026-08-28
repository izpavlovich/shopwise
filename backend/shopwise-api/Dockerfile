FROM node:20 AS build
WORKDIR /src
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate && npm run build

FROM node:20-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080

COPY package*.json ./
RUN npm install --omit=dev

COPY --from=build /src/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /src/node_modules/@prisma ./node_modules/@prisma
COPY --from=build /src/dist ./dist
COPY --from=build /src/prisma ./prisma
COPY --from=build /src/public ./public

EXPOSE 8080
CMD ["node", "dist/index.js"]
