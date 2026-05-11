import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

export function registerReportTools(server, client) {

  server.tool(
    'eventin_get_dashboard_reports',
    'Get high-level dashboard stats: total events, attendees, revenue, and recent activity.',
    {},
    async () => {
      try { return ok(await client.get('/reports')); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_event_report',
    'Get detailed statistics for a specific event: ticket sales by type, revenue, attendee count, check-in rate.',
    {
      id: z.number().int().positive().describe('Event post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/reports/${id}`)); }
      catch (e) { return err(e); }
    }
  );
}
