# Eventin MCP Server

> Manage your [Eventin](https://wordpress.org/plugins/eventin/) WordPress events with Claude, Codex, or any AI assistant that supports the [Model Context Protocol](https://modelcontextprotocol.io).

Once connected, you can say things like:

- *"Create a Tech Conference on June 15–16 in New York with VIP and General tickets"*
- *"Show me all draft events"*
- *"List attendees for event 42 who haven't paid yet"*
- *"Resend the ticket to attendee 123"*
- *"Clone the Summer Summit event and set it to draft"*
- *"What's the revenue report for event 55?"*
- *"Enable the Zoom integration"*

---

## Requirements

- **Node.js 18+**
- A WordPress site with the **Eventin** plugin active
- A WordPress **Application Password** (not your login password — see setup below)

---

## Installation

### Option 1 — npx (no install needed)

```bash
npx eventin-mcp
```

### Option 2 — Global install

```bash
npm install -g eventin-mcp
eventin-mcp
```

### Option 3 — Clone the repo

```bash
git clone https://github.com/arraytics/eventin-mcp.git
cd eventin-mcp
npm install
```

---

## Configuration

### Step 1 — Generate a WordPress Application Password

1. Log into your WordPress admin panel
2. Go to **Users → Profile**
3. Scroll to **Application Passwords**
4. Enter a name (e.g. `Claude MCP`) → click **Add New Application Password**
5. **Copy the password shown** — it looks like `Ab12 Cd34 Ef56 Gh78 Ij90 Kl12`

> The user account must have Eventin admin capabilities (`etn_manage_event`, etc.). An **Administrator** or **Event Manager** role works out of the box.

### Step 2 — Set your credentials

**Option A — `.env` file** (for local/repo usage):

```bash
cp .env.example .env
```

Edit `.env`:

```env
EVENTIN_SITE_URL=https://your-wordpress-site.com
EVENTIN_USERNAME=your-wp-username
EVENTIN_APP_PASSWORD=Ab12 Cd34 Ef56 Gh78 Ij90 Kl12
```

**Option B — Environment variables** (for Claude Desktop / Codex config — see below).

---

## Connect to Claude Desktop

Edit your Claude Desktop config file:

- **Mac:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add the `mcpServers` section:

```json
{
  "mcpServers": {
    "eventin": {
      "command": "npx",
      "args": ["eventin-mcp"],
      "env": {
        "EVENTIN_SITE_URL": "https://your-wordpress-site.com",
        "EVENTIN_USERNAME": "your-wp-username",
        "EVENTIN_APP_PASSWORD": "Ab12 Cd34 Ef56 Gh78 Ij90 Kl12"
      }
    }
  }
}
```

> If you cloned the repo instead of using npx, replace `"npx"` + `["eventin-mcp"]` with:
> ```json
> "command": "node",
> "args": ["/absolute/path/to/eventin-mcp/src/index.js"]
> ```

**Restart Claude Desktop** (Cmd+Q → reopen). The Eventin tools will appear in the tools panel.

---

## Connect to OpenAI Codex

Add to your Codex MCP config (`~/.codex/config.toml`):

```toml
[[mcp_servers]]
name = "eventin"
command = "npx"
args = ["eventin-mcp"]

[mcp_servers.env]
EVENTIN_SITE_URL = "https://your-wordpress-site.com"
EVENTIN_USERNAME = "your-wp-username"
EVENTIN_APP_PASSWORD = "Ab12 Cd34 Ef56 Gh78 Ij90 Kl12"
```

---

## Available Tools (42 total)

### Events
| Tool | Description |
|---|---|
| `eventin_list_events` | List events with filters (status, category, date range, search) |
| `eventin_get_event` | Get full event details by ID |
| `eventin_create_event` | Create a new event with tickets, speakers, schedule |
| `eventin_update_event` | Update any event fields |
| `eventin_delete_event` | Permanently delete an event |
| `eventin_clone_event` | Duplicate an event |
| `eventin_bulk_update_event_status` | Publish/draft/trash multiple events at once |
| `eventin_get_event_authors` | List users who can be set as event authors |

### Attendees
| Tool | Description |
|---|---|
| `eventin_list_attendees` | List attendees, filter by event/status/payment |
| `eventin_get_attendee` | Get attendee details |
| `eventin_create_attendee` | Manually register an attendee |
| `eventin_update_attendee` | Update attendee info or status |
| `eventin_delete_attendee` | Remove an attendee |
| `eventin_resend_ticket` | Resend ticket confirmation email |
| `eventin_send_certificate` | Send attendance certificate email |

### Speakers
| Tool | Description |
|---|---|
| `eventin_list_speakers` | List all speakers |
| `eventin_get_speaker` | Get speaker profile |
| `eventin_create_speaker` | Create speaker with bio, social links, photo |
| `eventin_update_speaker` | Update speaker profile |
| `eventin_delete_speaker` | Delete a speaker |
| `eventin_clone_speaker` | Duplicate a speaker |

### Schedules
| Tool | Description |
|---|---|
| `eventin_list_schedules` | List schedule records |
| `eventin_get_schedule` | Get a schedule with its session slots |
| `eventin_create_schedule` | Create a day's agenda with sessions |
| `eventin_update_schedule` | Update a schedule |
| `eventin_delete_schedule` | Delete a schedule |
| `eventin_clone_schedule` | Duplicate a schedule |

### Orders / Bookings
| Tool | Description |
|---|---|
| `eventin_list_orders` | List orders, filter by event/status |
| `eventin_get_order` | Get full order with attendee details |
| `eventin_create_order` | Create a booking order |
| `eventin_update_order` | Update order status |
| `eventin_delete_order` | Delete an order |
| `eventin_resend_order_tickets` | Resend all tickets for an order |
| `eventin_refund_order` | Trigger a refund |

### Categories, Tags & Locations
| Tool | Description |
|---|---|
| `eventin_list_event_categories` | List event categories |
| `eventin_create_event_category` | Create a category |
| `eventin_update_event_category` | Update a category |
| `eventin_delete_event_category` | Delete a category |
| `eventin_list_event_tags` | List event tags |
| `eventin_create_event_tag` | Create a tag |
| `eventin_delete_event_tag` | Delete a tag |
| `eventin_list_speaker_categories` | List speaker categories |
| `eventin_create_speaker_category` | Create a speaker category |
| `eventin_list_locations` | List venue locations |

### Settings & Extensions
| Tool | Description |
|---|---|
| `eventin_get_settings` | Get all plugin settings |
| `eventin_update_settings` | Update settings |
| `eventin_list_extensions` | List all modules/integrations and their status |
| `eventin_toggle_extension` | Enable or disable a module |

### Reports
| Tool | Description |
|---|---|
| `eventin_get_dashboard_reports` | Dashboard totals (events, attendees, revenue) |
| `eventin_get_event_report` | Per-event stats (ticket sales, check-in rate) |

---

## Security

- **Application Passwords** are scoped tokens independent of your login password. They can be revoked individually from WP Admin → Users → Profile → Application Passwords.
- **Credentials** are passed via environment variables and held in memory only. They are never written to disk by this server.
- **HTTPS** is strongly recommended. The server warns if your site URL is not HTTPS.
- **Revoke** the Application Password immediately if you suspect it has been leaked.
- **Least privilege**: if you want read-only access, create a WordPress user with only `etn_manage_dashboard` capability.

---

## Troubleshooting

| Error | Fix |
|---|---|
| `EVENTIN_SITE_URL is not set` | Credentials not passed — check your MCP client config |
| `HTTP 401` | Wrong username or Application Password |
| `HTTP 403` | User lacks Eventin capabilities — use Administrator or Event Manager role |
| `HTTP 404` on all requests | Wrong site URL, or Eventin plugin not activated |
| `Cannot reach ...` | Site is offline or unreachable |
| `Cannot find module` | Run `npm install` in the project directory |

---

## License

MIT © [Arraytics](https://arraytics.com)
