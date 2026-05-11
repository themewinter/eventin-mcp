import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

const ticketLineSchema = z.object({
  ticket_slug: z.string().describe('Ticket type slug matching the event ticket variation'),
  quantity: z.number().int().min(1).describe('Number of tickets of this type'),
});

const attendeeInOrderSchema = z.object({
  etn_name: z.string().describe('Attendee full name'),
  etn_email: z.string().email().describe('Attendee email'),
  etn_phone: z.string().optional(),
  ticket_slug: z.string().optional().describe('Which ticket type this attendee holds'),
  extra_fields: z.record(z.string(), z.union([z.string(), z.number(), z.array(z.string())])).optional(),
});

export function registerOrderTools(server, client) {

  server.tool(
    'eventin_list_orders',
    'List booking orders with optional filters.',
    {
      page: z.number().int().positive().optional().default(1),
      per_page: z.number().int().min(1).max(100).optional().default(10),
      event_id: z.number().int().positive().optional().describe('Filter by event ID'),
      search: z.string().optional().describe('Search by customer name or email'),
      status: z.enum(['pending', 'completed', 'cancelled', 'refunded', 'failed']).optional(),
    },
    async (params) => {
      try {
        const result = await client.list('/orders', params);
        return ok({ total: result.total, totalPages: result.totalPages, orders: result.data });
      } catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_order',
    'Get full details of a single order, including attendees and payment info.',
    {
      id: z.number().int().positive().describe('Order post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/orders/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_create_order',
    'Create a new booking order for an event.',
    {
      event_id: z.number().int().positive().describe('Event post ID (required)'),
      tickets: z.array(ticketLineSchema).min(1).describe('Tickets to purchase (required)'),
      customer_fname: z.string().optional(),
      customer_lname: z.string().optional(),
      customer_email: z.string().email().optional(),
      customer_phone: z.string().optional(),
      attendees: z.array(attendeeInOrderSchema).optional().describe('Per-attendee details'),
      status: z.enum(['pending', 'completed', 'cancelled']).optional().default('completed'),
      extra_fields: z.record(z.string(), z.unknown()).optional(),
    },
    async (body) => {
      try { return ok(await client.post('/orders', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_order',
    'Update an order — typically used to change order status.',
    {
      id: z.number().int().positive().describe('Order post ID'),
      status: z.enum(['pending', 'completed', 'cancelled', 'refunded', 'failed']).optional(),
      customer_fname: z.string().optional(),
      customer_lname: z.string().optional(),
      customer_email: z.string().email().optional(),
      customer_phone: z.string().optional(),
    },
    async ({ id, ...body }) => {
      try { return ok(await client.put(`/orders/${id}`, body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_delete_order',
    'Permanently delete an order and its associated attendee records.',
    {
      id: z.number().int().positive().describe('Order post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.del(`/orders/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_resend_order_tickets',
    'Resend all ticket confirmation emails for an order.',
    {
      id: z.number().int().positive().describe('Order post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/orders/${id}/resend-ticket`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_refund_order',
    'Trigger a refund for a completed order.',
    {
      id: z.number().int().positive().describe('Order post ID to refund'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/orders/${id}/refund`)); }
      catch (e) { return err(e); }
    }
  );
}
