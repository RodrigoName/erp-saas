# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
COPY apps/web/package.json ./
RUN npm install -g pnpm && pnpm install
COPY apps/web .
RUN pnpm build

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
