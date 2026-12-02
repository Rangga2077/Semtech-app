# Tailscale setup (phone access from anywhere)

[Tailscale](https://tailscale.com) puts the laptop and the phone on a private network (a *tailnet*), so the
phone reaches the academy from mobile data or another Wi-Fi without opening any port on the router. The free
Personal plan is enough. Install it yourself; the academy's scripts never install software or change
Tailscale settings.

## 1. Add the laptop

1. Install Tailscale for Windows from tailscale.com/download and sign in (Google, Microsoft, GitHub…).
2. Check it in PowerShell:

   ```powershell
   tailscale status
   ```

   The first line shows the laptop's Tailscale IP (`100.x.y.z`) and name.

## 2. Add the Android phone

1. Install **Tailscale** from the Google Play Store.
2. Sign in with **the same account** as on the laptop.
3. Turn the connection on. The laptop appears in the phone's device list.

## 3. Turn on MagicDNS and HTTPS (recommended)

In the Tailscale admin console (login.tailscale.com/admin) → **DNS**:

1. Make sure **MagicDNS** is enabled. Devices get names such as `laptop.tail1234.ts.net`.
2. Under **HTTPS Certificates**, select **Enable HTTPS**.

Then, on the laptop, serve the academy over HTTPS **inside the tailnet** (run once; it persists across reboots):

```powershell
tailscale serve --bg 3000
```

This forwards `https://<laptop>.<tailnet>.ts.net` to the academy on the laptop. Check or undo it with:

```powershell
tailscale serve status
```

```powershell
tailscale serve reset
```

Use `serve`, **not** `funnel`: Funnel publishes the site to the whole internet.

Why HTTPS matters: browsers only allow service workers on HTTPS (or localhost). On the HTTPS address the
phone can install the academy to the home screen and open saved lessons offline. On plain http (LAN or
`http://100.x.y.z:3000`) it works online only.

## 4. Open it on the phone

`.\scripts\start-production.ps1` prints every address. On the phone, prefer:

| Address | Works from | Offline / install |
| --- | --- | --- |
| `https://<laptop>.<tailnet>.ts.net` (Tailscale Serve) | anywhere with Tailscale on | **Yes** |
| `http://<laptop>.<tailnet>.ts.net:3000` (MagicDNS) | anywhere with Tailscale on | No |
| `http://100.x.y.z:3000` (Tailscale IP) | anywhere with Tailscale on | No |

To install: open the HTTPS address in Chrome → menu (⋮) → **Add to Home screen** / **Install app**.

## 5. Supabase sign-in links

Email confirmation links must point back to an address Supabase allows. In Supabase → Authentication →
URL Configuration → Redirect URLs, add the addresses you use, for example
`https://<laptop>.<tailnet>.ts.net/auth/callback` ([DATABASE.md](DATABASE.md)).

## Security notes

- Tailscale encrypts the connection and limits who can reach the laptop to your own devices, but it is
  **not** the app's authentication. Personal data still requires signing in, and RLS still limits every query
  to the signed-in user.
- Ollama stays on 127.0.0.1:11434. Tailscale does not expose it, and the phone never calls it directly.
- When Tailscale Serve forwards requests, the browser's origin is the `ts.net` name. The start scripts allow
  exactly that name for Server Actions (`APP_ALLOWED_ORIGINS`); any other origin is still rejected.
- Remove lost or old devices in the admin console (Machines → … → Remove).

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `tailscale status` says logged out | Run `tailscale up` or sign in from the tray icon. |
| Phone cannot reach the laptop | Tailscale switched on on both? Same account? The laptop awake? |
| `https://…ts.net` fails | HTTPS certificates enabled in DNS settings? `tailscale serve status` shows port 3000? Is the academy running? |
| Saving a note fails only on the HTTPS address | Start the app with the scripts (they set `APP_ALLOWED_ORIGINS`). If you start it another way, set `APP_ALLOWED_ORIGINS=<laptop>.<tailnet>.ts.net`. |
