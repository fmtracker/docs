---
title: FmTracker Docs
description: FmTracker records the music you play. Its API stores plays and returns statistics, recommendations and cover art.
---

FmTracker is an open, non-commercial listening tracker. It records what you play, shows complete
statistics, and finds music and people that match your taste.

Everything runs on one HTTP API, a server called [femme](https://github.com/fmtracker/femme). Reading is
free and most reads need no account.

- [Quickstart](./quickstart/): create an account, send a play and read it back.
- [Players and scrobblers](./connect/players/): record what you play on Linux, Windows or in a browser.
- [Sign users in to your app](./guides/sign-in-users/): OAuth without a client secret.
- [Coming from Last.fm](./connect/lastfm/): point an existing app at FmTracker.
- [API reference](./api/): every route, parameter and response.

## The server address

The API is at `https://api.femme.elisiei.cc`. If you [run your own server](./self-hosting/), use its address instead.
