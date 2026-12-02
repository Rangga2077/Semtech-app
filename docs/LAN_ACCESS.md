# Same Wi-Fi (LAN) access

The phone can open the academy directly over the home Wi-Fi. This needs no extra software, but it is
**plain http**, so the browser treats it as an insecure origin: the app works online, but it cannot be
installed and has no offline mode. For those, use the Tailscale HTTPS address ([TAILSCALE_SETUP.md](TAILSCALE_SETUP.md)).

## Steps

1. Connect the laptop and the phone to the **same Wi-Fi network** (not a guest network, which usually
   isolates devices).
2. On the laptop, make sure the network profile is **Private**: Settings → Network & internet → Wi-Fi →
   your network → Network profile type → Private. Windows blocks incoming connections on Public networks.
3. Start the server: `.\scripts\start-production.ps1`. It prints the address, for example
   `Same Wi-Fi: http://192.168.68.50:3000`.
4. The first time Node.js listens on the network, Windows Defender Firewall asks whether to allow it.
   Allow it on **Private networks only**. Do not allow Public networks.
5. On the phone, open that address in Chrome.

If the laptop's address changes (routers hand them out), the script prints the new one. A DHCP reservation
in the router keeps it fixed.

## What is reachable, and what is not

| Port | Listens on | Reachable from the phone |
| --- | --- | --- |
| 3000 (academy) | 0.0.0.0 (all interfaces) | Yes, on the LAN and the tailnet |
| 11434 (Ollama) | 127.0.0.1 only | **No.** The phone talks only to the academy, whose server calls Ollama on loopback. |

Never set `OLLAMA_HOST=0.0.0.0` and never add a firewall rule for 11434. `.\scripts\check-services.ps1`
reports Ollama's binding and any inbound rule for that port.

Being on the same Wi-Fi is not a login: in cloud mode personal data still requires signing in, and every
database query is limited to the signed-in user by RLS. In demo mode there are no accounts, so anyone on
the network could open the app (the AI tutor stays off unless `TUTOR_DEMO_MODE=on`).

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Phone cannot connect | Same network? Profile Private? Firewall prompt answered "Allow" for Private? `check-services.ps1` shows "App :3000 listening on 0.0.0.0"? |
| Worked yesterday, not today | The laptop's IP changed; use the address the script prints now. |
| "Save for offline" says it needs HTTPS | Expected on http; use the Tailscale HTTPS address. |
| Sign-in link from the email fails on the phone | Add `http://<laptop-ip>:3000/auth/callback` to the Supabase redirect URLs ([DATABASE.md](DATABASE.md)). |
