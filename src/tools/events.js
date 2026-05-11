import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

const ticketVariationSchema = z.object({
  etn_ticket_name: z.string().describe('Ticket tier name e.g. "Early Bird", "VIP"'),
  etn_ticket_price: z.number().min(0).describe('Price (0 for free tickets)'),
  etn_ticket_qty: z.number().int().min(0).describe('Available quantity'),
  etn_ticket_type: z.enum(['free', 'paid']).optional().default('paid'),
  etn_ticket_slug: z.string().optional().describe('URL-safe unique slug for this ticket type'),
  etn_ticket_description: z.string().optional().describe('Short description of this ticket tier'),
});

export function registerEventTools(server, client) {

  server.tool(
    'eventin_list_events',
    'List Eventin events with optional filters. Returns a paginated list with total count.',
    {
      page: z.number().int().positive().optional().default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).optional().default(10).describe('Results per page, max 100'),
      search: z.string().optional().describe('Search by event title keyword'),
      status: z.enum(['publish', 'draft', 'pending', 'any']).optional().describe('Filter by publication status'),
      category: z.number().int().positive().optional().describe('Filter by category ID'),
      start_date: z.string().optional().describe('Show events from this date (YYYY-MM-DD)'),
      end_date: z.string().optional().describe('Show events before this date (YYYY-MM-DD)'),
    },
    async (params) => {
      try {
        const result = await client.list('/events', params);
        return ok({ total: result.total, totalPages: result.totalPages, events: result.data });
      } catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_event',
    'Get full details of a single event by ID, including tickets, speakers, schedules, and categories.',
    {
      id: z.number().int().positive().describe('Event post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/events/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_create_event',
    'Create a new Eventin event. title, timezone, start_date, end_date, start_time, and end_time are required.',
    {
      title: z.string().min(1).describe('Event title (required)'),
      timezone: z.string().describe('Timezone e.g. "America/New_York" or "Asia/Dhaka" (required)'),
      start_date: z.string().describe('Start date YYYY-MM-DD (required)'),
      end_date: z.string().describe('End date YYYY-MM-DD (required)'),
      start_time: z.string().describe('Start time e.g. "09:00 AM" (required)'),
      end_time: z.string().describe('End time e.g. "05:00 PM" (required)'),
      description: z.string().optional().describe('Full description — HTML supported'),
      excerpt: z.string().optional().describe('Short summary shown in listings'),
      visibility_status: z.enum(['publish', 'draft', 'pending']).optional().default('publish'),
      event_type: z.enum(['in-person', 'online', 'hybrid']).optional(),
      location: z.string().optional().describe('Venue name or address'),
      location_type: z.enum(['venue', 'online', 'hybrid']).optional(),
      categories: z.array(z.number().int()).optional().describe('Category IDs to assign'),
      tags: z.array(z.number().int()).optional().describe('Tag IDs to assign'),
      speaker: z.array(z.number().int()).optional().describe('Speaker post IDs'),
      organizer: z.array(z.number().int()).optional().describe('Organizer user IDs'),
      ticket_variations: z.array(ticketVariationSchema).optional().describe('Ticket tiers for this event'),
      total_ticket: z.number().int().min(0).optional().describe('Total available tickets'),
      registration_deadline: z.string().optional().describe('Deadline datetime YYYY-MM-DD HH:MM:SS'),
      etn_enable_global_stock: z.boolean().optional().describe('Share stock across all ticket types'),
      etn_global_stock: z.number().int().min(0).optional().describe('Global stock limit'),
      faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
      event_socials: z.object({
        facebook: z.string().url().optional(),
        twitter: z.string().url().optional(),
        linkedin: z.string().url().optional(),
        youtube: z.string().url().optional(),
        instagram: z.string().url().optional(),
      }).optional(),
      recurring_enabled: z.enum(['yes', 'no']).optional(),
    },
    async (body) => {
      try { return ok(await client.post('/events', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_event',
    'Update an existing event. Pass only the fields you want to change alongside the required id.',
    {
      id: z.number().int().positive().describe('Event post ID to update'),
      title: z.string().optional(),
      timezone: z.string().optional(),
      start_date: z.string().optional().describe('YYYY-MM-DD'),
      end_date: z.string().optional().describe('YYYY-MM-DD'),
      start_time: z.string().optional(),
      end_time: z.string().optional(),
      description: z.string().optional(),
      excerpt: z.string().optional(),
      visibility_status: z.enum(['publish', 'draft', 'pending']).optional(),
      event_type: z.enum(['in-person', 'online', 'hybrid']).optional(),
      location: z.string().optional(),
      location_type: z.enum(['venue', 'online', 'hybrid']).optional(),
      categories: z.array(z.number().int()).optional(),
      tags: z.array(z.number().int()).optional(),
      speaker: z.array(z.number().int()).optional(),
      organizer: z.array(z.number().int()).optional(),
      ticket_variations: z.array(ticketVariationSchema).optional(),
      total_ticket: z.number().int().min(0).optional(),
      registration_deadline: z.string().optional(),
      etn_enable_global_stock: z.boolean().optional(),
      etn_global_stock: z.number().int().min(0).optional(),
      faq: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
      recurring_enabled: z.enum(['yes', 'no']).optional(),
    },
    async ({ id, ...body }) => {
      try { return ok(await client.put(`/events/${id}`, body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_delete_event',
    'Permanently delete an event. This cannot be undone.',
    {
      id: z.number().int().positive().describe('Event post ID to delete'),
    },
    async ({ id }) => {
      try { return ok(await client.del(`/events/${id}`, { force: true })); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_clone_event',
    'Duplicate an existing event and return the new clone.',
    {
      id: z.number().int().positive().describe('Event post ID to clone'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/events/${id}/clone`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_bulk_update_event_status',
    'Change the publication status of multiple events at once.',
    {
      ids: z.array(z.number().int()).min(1).describe('Array of event post IDs'),
      status: z.enum(['publish', 'draft', 'pending', 'trash']).describe('Target status'),
    },
    async (body) => {
      try { return ok(await client.put('/events/update-status', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_event_authors',
    'List WordPress users who can be assigned as event authors.',
    {},
    async () => {
      try { return ok(await client.get('/events/authors')); }
      catch (e) { return err(e); }
    }
  );
}
