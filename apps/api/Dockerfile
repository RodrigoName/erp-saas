# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
COPY apps/api/package.json ./
RUN npm install -g pnpm && pnpm install
COPY apps/api .
RUN pnpm prisma generate
RUN pnpm build

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
EXPOSE 3001
CMD ["node", "dist/main"]
