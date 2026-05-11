import { z } from 'zod';

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const err = (e) => ({ content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });

const socialSchema = z.object({
  facebook: z.string().url().optional(),
  twitter: z.string().url().optional(),
  linkedin: z.string().url().optional(),
  youtube: z.string().url().optional(),
  instagram: z.string().url().optional(),
  website: z.string().url().optional(),
}).optional();

export function registerSpeakerTools(server, client) {

  server.tool(
    'eventin_list_speakers',
    'List speakers with optional search and pagination.',
    {
      page: z.number().int().positive().optional().default(1),
      per_page: z.number().int().min(1).max(100).optional().default(10),
      search: z.string().optional().describe('Search by name'),
    },
    async (params) => {
      try {
        const result = await client.list('/speakers', params);
        return ok({ total: result.total, totalPages: result.totalPages, speakers: result.data });
      } catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_get_speaker',
    'Get full profile of a single speaker by ID.',
    {
      id: z.number().int().positive().describe('Speaker post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/speakers/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_create_speaker',
    'Create a new speaker profile.',
    {
      name: z.string().min(1).describe('Full name (required)'),
      email: z.string().email().optional(),
      designation: z.string().optional().describe('Job title e.g. "CTO"'),
      company_name: z.string().optional(),
      company_url: z.string().url().optional(),
      summary: z.string().optional().describe('Bio — HTML supported'),
      organizer_bio: z.string().optional().describe('Short bio for listings'),
      phone: z.string().optional(),
      image: z.string().url().optional().describe('Profile photo URL'),
      image_id: z.number().int().optional().describe('WP media attachment ID'),
      company_logo: z.string().url().optional(),
      company_logo_id: z.number().int().optional(),
      category: z.array(z.number().int()).optional().describe('Speaker category term IDs'),
      social: socialSchema,
    },
    async (body) => {
      try { return ok(await client.post('/speakers', body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_update_speaker',
    'Update an existing speaker profile. Pass only the fields to change.',
    {
      id: z.number().int().positive().describe('Speaker post ID'),
      name: z.string().optional(),
      email: z.string().email().optional(),
      designation: z.string().optional(),
      company_name: z.string().optional(),
      company_url: z.string().url().optional(),
      summary: z.string().optional(),
      organizer_bio: z.string().optional(),
      phone: z.string().optional(),
      image: z.string().url().optional(),
      image_id: z.number().int().optional(),
      company_logo: z.string().url().optional(),
      company_logo_id: z.number().int().optional(),
      category: z.array(z.number().int()).optional(),
      social: socialSchema,
    },
    async ({ id, ...body }) => {
      try { return ok(await client.put(`/speakers/${id}`, body)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_delete_speaker',
    'Permanently delete a speaker profile.',
    {
      id: z.number().int().positive().describe('Speaker post ID'),
    },
    async ({ id }) => {
      try { return ok(await client.del(`/speakers/${id}`)); }
      catch (e) { return err(e); }
    }
  );

  server.tool(
    'eventin_clone_speaker',
    'Duplicate a speaker profile.',
    {
      id: z.number().int().positive().describe('Speaker post ID to clone'),
    },
    async ({ id }) => {
      try { return ok(await client.get(`/speakers/${id}/clone`)); }
      catch (e) { return err(e); }
    }
  );
}
