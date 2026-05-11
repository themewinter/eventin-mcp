import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

const slotSchema = z.object({
  start_time: z.string().describe('Slot start time e.g. "09:00 AM"'),
  end_time: z.string().describe('Slot end time e.g. "10:00 AM"'),
  title: z.string().describe('Session title'),
  description: z.string().optional(),
  speaker: z.array(z.number().int()).optional().describe('Speaker IDs for this session'),
  location: z.string().optional().describe('Room or sub-location'),
});

export function registerScheduleTools(server, client) {

  server.tool(
    'eventin_list_schedules',
    'List schedule records with optional pagination.',
    {
      page: z.number().int().positive().optional().default(1),
      per_page: z.number().int().min(1).max(100).optional().default(10),
      search: z.string().optional(),
    },
    async (params) => {
      try {
        const result = await client.list('/schedules', params);
        return ok({ total: result.total, totalPages: result.totalPages, schedules: result.data });
      } catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_schedule',
    'Get full details of a single schedule by ID.',
    {
      id: z.number().int().positive().describe('Schedule post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/schedules/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_create_schedule',
    'Create a new schedule (agenda/programme) for an event day.',
    {
      program_title: z.string().min(1).describe('Day title e.g. "Day 1 – Main Sessions" (required)'),
      date: z.string().describe('Date YYYY-MM-DD (required)'),
      day_name: z.string().optional().describe('Label shown on event page e.g. "Day 1"'),
      post_status: z.enum(['publish', 'draft']).optional().default('publish'),
      hide_date_on_event_page: z.boolean().optional().default(false),
      schedule_slot: z.array(slotSchema).optional().describe('Individual session slots'),
    },
    async (body) => {
      try { return ok(await client.post('/schedules', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_schedule',
    'Update an existing schedule. Pass only the fields to change.',
    {
      id: z.number().int().positive().describe('Schedule post ID'),
      program_title: z.string().optional(),
      date: z.string().optional().describe('YYYY-MM-DD'),
      day_name: z.string().optional(),
      post_status: z.enum(['publish', 'draft']).optional(),
      hide_date_on_event_page: z.boolean().optional(),
      schedule_slot: z.array(slotSchema).optional().describe('Session slots — replaces existing'),
    },
    async ({ id, ...body }) => {
      try { return ok(await client.put(`/schedules/${id}`, body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_delete_schedule',
    'Permanently delete a schedule.',
    {
      id: z.number().int().positive().describe('Schedule post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.del(`/schedules/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_clone_schedule',
    'Duplicate a schedule.',
    {
      id: z.number().int().positive().describe('Schedule post ID to clone'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/schedules/${id}/clone`)); }
      catch (e) { return err(e); }
    }
  );
}
