import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

export function registerTaxonomyTools(server, client) {

  // ── Event Categories ──────────────────────────────────────────────────────

  server.tool('eventin_list_event_categories', 'List all event categories.', {
    page: z.number().int().positive().optional().default(1),
    per_page: z.number().int().min(1).max(100).optional().default(50),
    search: z.string().optional(),
  }, async (params) => {
    try {
      const result = await client.list('/event/categories', params);
      return ok({ total: result.total, totalPages: result.totalPages, categories: result.data });
    } catch (e) { return err(e); }
  });

  server.tool('eventin_get_event_category', 'Get a single event category by ID.', {
    id: z.number().int().positive().describe('Category term ID'),
  }, async ({ id }) => {
    try { return ok(await client.get(`/event/categories/${id}`)); }
    catch (e) { return err(e); }
  });

  server.tool('eventin_create_event_category', 'Create a new event category.', {
    name: z.string().min(1).describe('Category name (required)'),
    slug: z.string().optional().describe('URL-safe slug (auto-generated if omitted)'),
    description: z.string().optional(),
    parent: z.number().int().optional().describe('Parent category ID for nesting'),
  }, async (body) => {
    try { return ok(await client.post('/event/categories', body)); }
    catch (e) { return err(e); }
  });

  server.tool('eventin_update_event_category', 'Update an event category.', {
    id: z.number().int().positive(),
    name: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    parent: z.number().int().optional(),
  }, async ({ id, ...body }) => {
    try { return ok(await client.put(`/event/categories/${id}`, body)); }
    catch (e) { return err(e); }
  });

  server.tool('eventin_delete_event_category', 'Delete an event category.', {
    id: z.number().int().positive().describe('Category term ID'),
  }, async ({ id }) => {
    try { return ok(await client.del(`/event/categories/${id}`)); }
    catch (e) { return err(e); }
  });

  // ── Event Tags ───────────────────────────────────────────────────────────

  server.tool('eventin_list_event_tags', 'List all event tags.', {
    page: z.number().int().positive().optional().default(1),
    per_page: z.number().int().min(1).max(100).optional().default(50),
    search: z.string().optional(),
  }, async (params) => {
    try {
      const result = await client.list('/event/tags', params);
      return ok({ total: result.total, totalPages: result.totalPages, tags: result.data });
    } catch (e) { return err(e); }
  });

  server.tool('eventin_create_event_tag', 'Create a new event tag.', {
    name: z.string().min(1).describe('Tag name (required)'),
    slug: z.string().optional(),
    description: z.string().optional(),
  }, async (body) => {
    try { return ok(await client.post('/event/tags', body)); }
    catch (e) { return err(e); }
  });

  server.tool('eventin_delete_event_tag', 'Delete an event tag.', {
    id: z.number().int().positive().describe('Tag term ID'),
  }, async ({ id }) => {
    try { return ok(await client.del(`/event/tags/${id}`)); }
    catch (e) { return err(e); }
  });

  // ── Speaker Categories ───────────────────────────────────────────────────

  server.tool('eventin_list_speaker_categories', 'List all speaker categories.', {
    page: z.number().int().positive().optional().default(1),
    per_page: z.number().int().min(1).max(100).optional().default(50),
  }, async (params) => {
    try {
      const result = await client.list('/speaker/categories', params);
      return ok({ total: result.total, totalPages: result.totalPages, categories: result.data });
    } catch (e) { return err(e); }
  });

  server.tool('eventin_create_speaker_category', 'Create a new speaker category.', {
    name: z.string().min(1).describe('Category name (required)'),
    slug: z.string().optional(),
    description: z.string().optional(),
  }, async (body) => {
    try { return ok(await client.post('/speaker/categories', body)); }
    catch (e) { return err(e); }
  });

  // ── Locations ────────────────────────────────────────────────────────────

  server.tool('eventin_list_locations', 'List event venue locations.', {
    page: z.number().int().positive().optional().default(1),
    per_page: z.number().int().min(1).max(100).optional().default(50),
  }, async (params) => {
    try {
      const result = await client.list('/event/locations', params);
      return ok({ total: result.total, totalPages: result.totalPages, locations: result.data });
    } catch (e) { return err(e); }
  });
}
