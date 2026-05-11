import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

export function registerSettingsTools(server, client) {

  server.tool(
    'eventin_get_settings',
    'Get all current Eventin plugin settings (currency, payment gateways, email templates, etc.).',
    {},
    async () => {
      try { return ok(await client.get('/settings')); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_settings',
    'Update Eventin plugin settings. Use eventin_get_settings first to see available keys.',
    {
      settings: z.record(z.string(), z.unknown())
        .describe('Key-value pairs to update — keys match what eventin_get_settings returns'),
    },
    async ({ settings }) => {
      try { return ok(await client.put('/settings', settings)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_list_extensions',
    'List all Eventin modules, add-ons, and integrations with their enabled/disabled status.',
    {},
    async () => {
      try { return ok(await client.get('/extensions')); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_toggle_extension',
    'Enable or disable an Eventin module or integration.',
    {
      key: z.string().describe('Extension key as returned by eventin_list_extensions'),
      status: z.enum(['active', 'inactive']).describe('Desired status'),
    },
    async (body) => {
      try { return ok(await client.put('/extensions', body)); }
      catch (e) { return err(e); }
    }
  );
}
