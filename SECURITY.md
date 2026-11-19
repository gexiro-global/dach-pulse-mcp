# Security Policy

**Gexiro DACH Pulse MCP (`com.gexiro/dach-pulse-mcp`)** is maintained by **Gexiro Global Enterprises Ltd**.

## Architecture Notes
- Keyless read-only open-data queries (no user API keys or credentials are required or stored by MCP clients).
- Transport: HTTPS Streamable HTTP at `https://gexiro.com/api/alexa/v1/mcp` or zero-dependency Node.js STDIO bridge (`bin/dach-pulse-mcp.mjs`).

## Reporting a Vulnerability
Please report security issues privately to `engineering@gexiro.com` with reproduction details. We aim to acknowledge reports within 48 hours.
