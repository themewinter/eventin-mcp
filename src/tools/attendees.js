import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

export function registerAttendeeTools(server, client) {

  server.tool(
    'eventin_list_attendees',
    'List attendees with optional filters. Can be scoped to a specific event.',
    {
      page: z.number().int().positive().optional().default(1),
      per_page: z.number().int().min(1).max(100).optional().default(10),
      event_id: z.number().int().positive().optional().describe('Filter by event ID'),
      search: z.string().optional().describe('Search by name or email'),
      payment_status: z.enum(['pending', 'success', 'failed', 'refunded']).optional(),
      ticket_status: z.enum(['pending', 'approved']).optional(),
      ticket_id: z.string().optional().describe('Filter by ticket type slug'),
    },
    async (params) => {
      try {
        const result = await client.list('/attendees', params);
        return ok({ total: result.total, totalPages: result.totalPages, attendees: result.data });
      } catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_attendee',
    'Get full details of a single attendee by ID.',
    {
      id: z.number().int().positive().describe('Attendee post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/attendees/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_create_attendee',
    'Manually register an attendee for an event.',
    {
      etn_name: z.string().min(1).describe('Attendee full name (required)'),
      etn_email: z.string().email().describe('Email address (required)'),
      etn_event_id: z.number().int().positive().describe('Event post ID (required)'),
      etn_phone: z.string().optional(),
      ticket_name: z.string().optional().describe('Ticket tier name'),
      ticket_slug: z.string().optional().describe('Ticket type slug'),
      ticket_id: z.string().optional().describe('Unique ticket ID (auto-generated if omitted)'),
      etn_ticket_price: z.number().min(0).optional(),
      etn_attendeee_ticket_status: z.enum(['pending', 'approved']).optional().default('approved'),
      etn_status: z.enum(['success', 'failed', 'pending']).optional().default('success'),
      extra_fields: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string())])).optional()
        .describe('Custom registration fields as key-value pairs'),
    },
    async (body) => {
      try { return ok(await client.post('/attendees', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_attendee',
    'Update an attendee record — correct details or change ticket/payment status.',
    {
      id: z.number().int().positive().describe('Attendee post ID'),
      etn_name: z.string().optional(),
      etn_email: z.string().email().optional(),
      etn_phone: z.string().optional(),
      etn_attendeee_ticket_status: z.enum(['pending', 'approved']).optional(),
      etn_status: z.enum(['success', 'failed', 'pending']).optional(),
      extra_fields: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string())])).optional(),
    },
    async ({ id, ...body }) => {
      try { return ok(await client.put(`/attendees/${id}`, body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_delete_attendee',
    'Permanently delete an attendee record.',
    {
      id: z.number().int().positive().describe('Attendee post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.del(`/attendees/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_resend_ticket',
    'Resend the ticket confirmation email to an attendee.',
    {
      id: z.number().int().positive().describe('Attendee post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/attendees/${id}/resend-ticket`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_send_certificate',
    'Send the attendance certificate email to an attendee.',
    {
      id: z.number().int().positive().describe('Attendee post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/attendees/${id}/send-certificate`)); }
      catch (e) { return err(e); }
    }
  );
}
