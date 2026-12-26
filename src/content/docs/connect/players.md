---
title: Players and scrobblers
description: Record what you play on Linux, Windows, in a browser or in any ListenBrainz player.
---

Each of these needs the server address and an [API token](../../quickstart/#2-create-an-api-token).

| You listen on | Use |
|---|---|
| Linux or Windows | [macht](#linux-and-windows) |
| A website such as YouTube Music | [Web Scrobbler](#browser) |
| An app that supports ListenBrainz | [its ListenBrainz settings](#listenbrainz-players) |
| An app made for Last.fm | [its server address](../../connect/lastfm/) |
| Discord | [ahorn](https://github.com/fmtracker/ahorn), a bot that shows what you play |

## Linux and Windows

[macht](https://github.com/fmtracker/macht) watches the media players on your computer and submits what they play. It
ignores browsers and video players. Plays wait on disk while the server is down.

On Linux, put the address and token in `~/.config/macht/env`:

```sh
FEMME_URL=https://api.femme.elisiei.cc
FEMME_TOKEN=paste-the-token-here
```

The [macht README](https://github.com/fmtracker/macht#readme) covers building it and starting it with systemd, runit, NixOS or
Windows. `macht --list` shows the players it sees.

## Browser

[Our Web Scrobbler](https://github.com/fmtracker/web-scrobbler) has a FmTracker account in its options. Set the server
address and the token there.

The original [Web Scrobbler](https://web-scrobbler.com) works through ListenBrainz. In its ListenBrainz account settings,
set the API URL to `https://api.femme.elisiei.cc/listenbrainz` and the token to your API token. Its love button always goes to
listenbrainz.org, so it does not reach FmTracker.

## ListenBrainz players

Most players ask for the base address, such as `https://api.femme.elisiei.cc`, and a token. The routes are
[`/1/submit-listens`](../../api/operations/submitlistens/) and [`/1/validate-token`](../../api/operations/validatetoken/).
