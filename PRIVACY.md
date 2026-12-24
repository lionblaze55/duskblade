# Privacy

Last updated: 24 December 2026

Duskblade has no accounts, ads, analytics or tracking. The developer does not collect or receive any data from it.

**On your device.** Your progress, settings and player name are saved on your device. Options > Reset deletes them, and so does uninstalling the app.

**Update check.** The Android app and the downloaded HTML file ask GitHub once a day whether there is a newer version. GitHub sees your IP address when that happens. Turn it off under Options > Updates. The web version doesn't do this, but it is hosted on GitHub Pages, so GitHub sees your visit.

**Online duels.** Apart from the update check, the game only uses the internet when you create or join a room. When you do:

- Your player name, your fighter's look and weapon, and your moves are sent to the other player.
- They pass through public relay services: HiveMQ, EMQX, Eclipse Mosquitto and PeerJS. This traffic is not private. Don't use your real name as a player name if that matters to you.
- Google and Cloudflare STUN servers are asked for your public network address so that the two devices can connect directly.
- If a direct connection works, you and the other player's devices can see each other's IP address.

Those services see your IP address, as any website does, and have their own privacy policies. Only share room codes with people you trust.

**Permissions.** The Android app asks for internet access only.

**Contact.** Open an issue at https://github.com/lionblaze55/duskblade/issues
