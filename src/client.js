export class WordPressClient {
  constructor() {
    const siteUrl = process.env.EVENTIN_SITE_URL;
    const username = process.env.EVENTIN_USERNAME;
    const appPassword = process.env.EVENTIN_APP_PASSWORD;

    if (!siteUrl) throw new Error('EVENTIN_SITE_URL is not set');
    if (!username) throw new Error('EVENTIN_USERNAME is not set');
    if (!appPassword) throw new Error('EVENTIN_APP_PASSWORD is not set');

    if (!siteUrl.startsWith('https://')) {
      process.stderr.write(
        '[eventin-mcp] WARNING: EVENTIN_SITE_URL is not HTTPS. ' +
        'Credentials will be sent in plaintext. Use HTTPS in production.\n'
      );
    }

    this.baseUrl = `${siteUrl.replace(/\/$/, '')}/wp-json/eventin/v2`;
    // Stored only in memory, never written to disk or logs
    this._auth = 'Basic ' + Buffer.from(`${username}:${appPassword}`).toString('base64');
  }

  async request(method, path, { body, params, withHeaders = false } = {}) {
    const url = new URL(`${this.baseUrl}${path}`);

    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const opts = {
      method,
      headers: {
        Authorization: this._auth,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    };

    if (body !== undefined) {
      opts.body = JSON.stringify(body);
    }

    let res;
    try {
      res = await fetch(url.toString(), opts);
    } catch (networkErr) {
      throw new Error(
        `Cannot reach ${url.hostname} — is the site running and reachable? (${networkErr.message})`
      );
    }

    if (!res.ok) {
      let msg = `HTTP ${res.status} ${res.statusText}`;
      try {
        const errBody = await res.json();
        msg = errBody.message || errBody.code || msg;
      } catch {}
      throw new Error(msg);
    }

    if (res.status === 204) {
      return withHeaders ? { data: null, total: 0, totalPages: 0 } : null;
    }

    const data = await res.json();

    if (withHeaders) {
      return {
        data,
        total: parseInt(res.headers.get('X-WP-Total') || '0', 10),
        totalPages: parseInt(res.headers.get('X-WP-TotalPages') || '0', 10),
      };
    }

    return data;
  }

  list(path, params) { return this.request('GET', path, { params, withHeaders: true }); }
  get(path, params) { return this.request('GET', path, { params }); }
  post(path, body) { return this.request('POST', path, { body }); }
  put(path, body) { return this.request('PUT', path, { body }); }
  del(path, body) { return this.request('DELETE', path, { body }); }
}
