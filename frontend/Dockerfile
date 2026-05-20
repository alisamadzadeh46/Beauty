FROM node:20-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# `sharp` (used by `next/image` for transform + AVIF/WebP encoding) ships its
# own prebuilt libvips for musl, but the install step still needs `libc6-compat`
# on alpine for the dynamic linker. Without this, sharp silently fails to load
# at runtime and `/_next/image` falls back to serving the original — defeating
# image optimization entirely.
RUN apk add --no-cache libc6-compat

# ---- deps ----
FROM base AS deps
COPY package.json ./
# `npm install` (not `npm ci`) because the host may have generated the
# lock file with a different npm version.
RUN npm install --no-audit --no-fund

# ---- dev ----
FROM base AS dev
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---- build ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---- runner (prod) ----
FROM base AS runner
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Sharp's native bindings live outside the standalone trace — copy them in
# explicitly so `next/image` can encode AVIF/WebP at runtime.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/sharp ./node_modules/sharp
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@img ./node_modules/@img
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
