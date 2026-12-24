# Duskblade

A 2D fighting game for Android and the browser, played as a paper shadow puppet show. You travel through six lands and relight the lanterns that the Hollow King put out. You can also fight a friend online with a room code.

It is free, has no ads, and is a single 160 KB page with no libraries in it.

## Screenshots

| | |
|---|---|
| ![Menu](docs/screenshots/1-menu.png) | ![Ember Fields](docs/screenshots/2-ember-fields.png) |
| ![Bamboo Hollow](docs/screenshots/3-bamboo-hollow.png) | ![Ash Monastery](docs/screenshots/5-ash-monastery.png) |

## Features

- Story mode with 24 opponents in six lands
- Duels, Survival and Training
- Online duels with a five-character room code or an invite link, on equal stats
- Eight weapons, each with its own moves and special
- Armor, helms, upgrades and weapon oils bought with coins you win. Nothing costs real money.
- Male and female fighters
- Touch controls on phones, rebindable keys on a computer

## Install

**Android 7 or newer:** download the APK from the [releases page](https://github.com/lionblaze55/duskblade/releases) and open it. Android will ask you to allow installs from your browser or file manager the first time.

**Browser:** [play it here](https://lionblaze55.github.io/duskblade/play/), or download the HTML file from a release and open it. It works offline, except for online duels.

The app and the downloaded HTML file check for a new version once a day and offer the download. You can turn that off in Options.

## Controls

| | Touch | Keyboard |
|---|---|---|
| Move, jump, crouch | stick | WASD or arrows |
| Weapon | blade button | J or Z |
| Kick | boot button | K or X |
| Heavy | fist button | L or C |

Hold Heavy to put your blue bar into the hit. With a full bar, holding it uses your weapon's special. The full move list is under Help in the game.

## Building

You need Node.js and Python 3 with the `cryptography` package. You don't need Android Studio or the Android SDK.

```
npm run build    # build/index.html
npm run apk      # build/game.apk
npm test         # rules and netcode
```

The browser tests also need Playwright: `npm install`, `npx playwright install chromium`, then `npm run test:browser`.

The first APK build makes a signing key in `tools/keys`. Keep a copy somewhere safe and never commit it. Phones only accept an update signed with the same key.

### Where things are

| File | What it does |
|---|---|
| `brand.json` | Name, app ID, version and links |
| `src/data.js` | Weapons, armor, opponents, lands and story text |
| `src/sim.js` | The rules: moves, damage, and the computer opponents |
| `src/render.js` | All the drawing: poses, bodies, cloth, stages, on-screen bars |
| `src/audio.js` | Sound effects and music |
| `src/net.js`, `src/rollback.js` | Rooms, connections and keeping two players in step |
| `src/update.js` | The check for new versions |
| `src/main.js`, `src/index.html` | Menus, input and saving |
| `tools/mkapk.py` | Writes and signs the APK |

To rename the game, run `node tools/rename.js "New Name"`.

### Releasing

Raise `version` and `versionCode` in `brand.json`, add a section to `CHANGELOG.md`, then push a tag such as `v1.8.0`. GitHub Actions runs the tests, builds the APK and web page, and publishes the release. Installed copies notice it within a day. The website updates by itself on every push to `main`.

Publishing needs two repository secrets, `RELEASE_KEY_PEM` and `RELEASE_CERT_PEM`, holding the contents of the two files in `tools/keys`.

## Online play

The game has no server of its own. It finds the other player through free public relays (HiveMQ, EMQX, two from Eclipse Mosquitto, and PeerJS) and then connects the two of you directly when it can. Those relays are run by other people for testing and hobby use, so online play may be down at times. They are listed at the top of `src/net.js` if you want to use your own.

See [PRIVACY.md](PRIVACY.md) for what gets sent.

## Support

If you enjoy the game, you can [buy me a coffee on Ko-fi](https://ko-fi.com/lionblaze55). Bug reports are welcome in the issues.

## License

GPL-3.0. See [LICENSE](LICENSE). All art, sound and code were made for this game. It is not affiliated with any other game or company.
