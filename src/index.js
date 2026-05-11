#!/usr/bin/env node
import { config } from 'dotenv';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { WordPressClient } from './client.js';
import { registerEventTools } from './tools/events.js';
import { registerAttendeeTools } from './tools/attendees.js';
import { registerSpeakerTools } from './tools/speakers.js';
import { registerScheduleTools } from './tools/schedules.js';
import { registerOrderTools } from './tools/orders.js';
import { registerTaxonomyTools } from './tools/taxonomy.js';
import { registerSettingsTools } from './tools/settings.js';
import { registerReportTools } from './tools/reports.js';

// Load .env file if present (ignored if env vars are already set by the MCP client)
config();

let client;
try {
  client = new WordPressClient();
} catch (err) {
  process.stderr.write(`[eventin-mcp] Startup error: ${err.message}\n\n`);
  process.stderr.write('Required environment variables:\n');
  process.stderr.write('  EVENTIN_SITE_URL      Your WordPress site URL (e.g. https://example.com)\n');
  process.stderr.write('  EVENTIN_USERNAME      Your WordPress username\n');
  process.stderr.write('  EVENTIN_APP_PASSWORD  Application Password from WP Admin → Users → Profile\n\n');
  process.stderr.write('See README.md for setup instructions.\n');
  process.exit(1);
}

const server = new McpServer({
  name: 'eventin',
  version: '1.0.0',
});

registerEventTools(server, client);
registerAttendeeTools(server, client);
registerSpeakerTools(server, client);
registerScheduleTools(server, client);
registerOrderTools(server, client);
registerTaxonomyTools(server, client);
registerSettingsTools(server, client);
registerReportTools(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
