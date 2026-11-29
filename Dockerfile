FROM node:24-alpine
WORKDIR /app
COPY . .
RUN node scripts/build.mjs && chown -R node:node /app
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
USER node
CMD ["node", "scripts/dev.mjs"]
