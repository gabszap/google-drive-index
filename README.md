# Google Drive Index

A fast, modern Google Drive directory listing powered by Cloudflare Workers. Supports personal drives, shared drives, multiple drives, login protection, dark mode, media playback, and more.

[![jsDelivr](https://data.jsdelivr.com/v1/package/npm/@googledrive/index/badge/rank)](https://www.jsdelivr.com/package/npm/@googledrive/index)
[![Month](https://data.jsdelivr.com/v1/package/npm/@googledrive/index/badge/month)](https://www.jsdelivr.com/package/npm/@googledrive/index)
[![Week](https://data.jsdelivr.com/v1/package/npm/@googledrive/index/badge/week)](https://www.jsdelivr.com/package/npm/@googledrive/index)

---

## Features

- Personal and Shared/Team Drive support
- Multiple drives with a unified homepage
- Login system (username/password + optional Google OAuth)
- Dark / Light theme with auto-detect
- In-browser media players (video, audio, PDF, images, code)
- Bulk file selection and download
- Search across drives
- Service Account support
- Per-folder `.password` protection
- Cloudflare KV or local session storage

---

## Quick Start

### 1. Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com) → Create a project
2. Enable the **Google Drive API**
3. Create **OAuth 2.0 credentials** (Desktop app type)
4. Copy your `client_id` and `client_secret`
5. Generate a `refresh_token` using [bdi-generator](https://bdi-generator.hashhackers.com)

### 2. Configure `src/worker.js`

Fill in your credentials at the top of the file:

```js
const authConfig = {
  "siteName": "My Drive Index",
  "client_id": "YOUR_CLIENT_ID",
  "client_secret": "YOUR_CLIENT_SECRET",
  "refresh_token": "YOUR_REFRESH_TOKEN",
  "roots": [
    {
      "id": "root",           // "root" for My Drive, or a Shared Drive / Folder ID
      "name": "My Drive",
      "protect_file_link": false
    }
  ]
};
```

> **Drive ID types:**
> - `"root"` — your personal Google Drive
> - Shared Drive ID — e.g. `0AOM2i7Mi3uWIUk9PVA` (from the Drive URL)
> - Folder ID — a specific folder (search won't work with folder IDs)

### 3. Deploy to Cloudflare Workers

```bash
npm install
npm run deploy
```

Or paste the worker code manually via the [Cloudflare Dashboard](https://dash.cloudflare.com) → Workers.

---

## Configuration Reference

### Auth Config

| Key | Default | Description |
|-----|---------|-------------|
| `siteName` | `"Google Drive Index"` | Site title shown in the navbar |
| `client_id` | `""` | Google OAuth client ID |
| `client_secret` | `""` | Google OAuth client secret |
| `refresh_token` | `""` | OAuth refresh token |
| `service_account` | `false` | Set `true` to use a Service Account instead |
| `enable_login` | `false` | Enable username/password login |
| `enable_social_login` | `false` | Enable Google sign-in button on login page |
| `google_client_id_for_login` | `""` | Google OAuth client ID for login |
| `google_client_secret_for_login` | `""` | Google OAuth client secret for login |
| `redirect_domain` | `""` | Your worker URL, e.g. `https://index.example.com` |
| `login_days` | `7` | Session duration in days |
| `users_list` | `[{username, password}]` | Local login users |
| `search_all_drives` | `true` | Search across all drives |
| `files_list_page_size` | `100` | Files per page |
| `direct_link_protection` | `false` | Require login to use direct download links |

### UI Config (selected)

| Key | Default | Description |
|-----|---------|-------------|
| `logo_image` | `true` | Use an image for the navbar logo |
| `logo_link_name` | CDN SVG | Navbar logo URL (if `logo_image: true`) |
| `display_size` | `true` | Show file sizes |
| `display_time` | `false` | Show modified timestamps |
| `render_readme_md` | `true` | Render `README.md` below file list |
| `render_head_md` | `true` | Render `HEAD.md` above file list |
| `second_domain_for_dl` | `false` | Route downloads through a second worker domain |
| `hide_footer` | `true` | Hide the page footer |

---

## Multiple Drives

Add entries to `roots` for each drive or folder:

```js
"roots": [
  { "id": "root",                     "name": "Personal",    "protect_file_link": false },
  { "id": "0AOM2i7Mi3uWIUk9PVA",     "name": "Team Drive",  "protect_file_link": false },
  { "id": "1A2B3C4D5E6F7G8H9I0J",     "name": "Archive",     "protect_file_link": true  },
]
```

---

## Service Account

Useful for Shared Drives without OAuth token sharing.

1. Create a Service Account in Google Cloud Console → download the JSON key
2. Share the drive with the service account email
3. Paste the JSON contents into `serviceaccounts`:

```js
const serviceaccounts = [
  { /* paste service account JSON here */ }
];
```

4. Set `"service_account": true` in `authConfig`

Multiple service accounts are supported — one is picked randomly per request.

---

## Login System

Set `"enable_login": true` in `authConfig`, then configure users:

```js
"users_list": [
  { "username": "alice", "password": "securepass1" },
  { "username": "bob",   "password": "securepass2" }
]
```

### Google Sign-In (optional)

```js
"enable_social_login": true,
"google_client_id_for_login": "YOUR_CLIENT_ID",
"google_client_secret_for_login": "YOUR_CLIENT_SECRET",
"redirect_domain": "https://your-worker.workers.dev"
```

Add `https://your-worker.workers.dev/google_callback` as an authorized redirect URI in Google Cloud Console.

---

## Per-Folder Password Protection

Add a `.password` file containing the password directly inside any Google Drive folder. The file is hidden from the index listing and required to access the folder.

---

## Encryption Keys

The session cookie is AES-CBC + HMAC encrypted. **Change the default keys before deploying:**

```js
const crypto_base_key = "YOUR_32_CHAR_HEX_KEY";  // 256-bit AES key (32 hex chars)
const hmac_base_key   = "YOUR_64_CHAR_HEX_KEY";  // 512-bit HMAC key (64 hex chars)
```

Generate random keys with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Development

```bash
npm install
npm run dev        # local wrangler dev server
npm run build:cdn  # build minified CDN assets
npm run deploy     # deploy to Cloudflare Workers
```

---

## Credits

- Base: [maple3142/GDIndex](https://github.com/maple3142/GDIndex) and [yanzai/goindex](https://github.com/yanzai/goindex)
- UI: [Bootstrap 5](https://getbootstrap.com) + [Bootstrap Icons](https://icons.getbootstrap.com)
- API: [Google Drive API](https://developers.google.com/drive/api)
- Media: [Plyr](https://github.com/sampotts/plyr), [pdf.js](https://github.com/mozilla/pdf.js)
- CDN: [jsDelivr](https://www.jsdelivr.com)
- Hosting: [Cloudflare Workers](https://workers.cloudflare.com)

---

## Sponsors

<a href="https://www.browserstack.com"><img src="https://i.imgur.com/UMYceGo.png" alt="BrowserStack" width="240"></a>
&nbsp;&nbsp;
<a href="https://tuta.com"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/tuta-logo.png" alt="Tuta" width="200"></a>
&nbsp;&nbsp;
<a href="https://1password.com"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/1password.png" alt="1Password" width="200"></a>

---

## Support

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-white.png)](https://www.buymeacoffee.com/bhadoo)

---

## License

[MIT License](LICENSE)
