FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
RUN chmod +x ./bin/dach-pulse-mcp.mjs
ENTRYPOINT ["node", "/app/bin/dach-pulse-mcp.mjs"]
