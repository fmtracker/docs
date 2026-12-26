---
title: Coming from Last.fm
description: Point an app made for Last.fm at FmTracker.
---

An app made for Last.fm works when it lets you change the server address. Set the address to:

```text
https://api.femme.elisiei.cc/2.0/
```

| App | Where to set the address |
|---|---|
| Pano Scrobbler | Add a GNU FM account with the API address |
| multi-scrobbler | A Libre.fm client or source with `urlBase`. Needs HTTPS |
| pylast | Pass `ws_server=("api.femme.elisiei.cc", "/2.0/")` to `_Network`. Needs HTTPS |

To bring your plays along, [import your history](../../guides/move-history/#from-lastfm).

## Supported methods

| Group | Methods |
|---|---|
| Sign-in | `auth.getToken`, `auth.getSession`, `auth.getMobileSession` |
| Submit | `track.updateNowPlaying`, `track.removeNowPlaying`, `track.scrobble`, `track.love`, `track.unlove` |
| User | `user.getInfo`, `user.getRecentTracks`, `user.getTopArtists`, `user.getTopAlbums`, `user.getTopTracks`, `user.getTopTags`, `user.getLovedTracks` |
| Details | `artist.getInfo`, `album.getInfo`, `track.getInfo`, by name or MusicBrainz ID |
| Search | `artist.search`, `album.search`, `track.search` |

## Differences

- Any `api_key` works for reads. The `client_id` of [your app](../../guides/sign-in-users/#register-your-app) raises the read limit, and a
  session key `sk` removes it.
- The server accepts `api_sig` and does not check it.
- `track.scrobble` takes 50 plays at a time. [`POST /v1/scrobbles`](../../guides/submit-plays/) takes 1000.
- Responses are XML unless you send `format=json`.

## Sign-in in the browser

Desktop and web sign-in need a website that serves the page `/connect/lastfm`, set as
[`FEMME_WEB_URL`](../../self-hosting/#settings). A sign-in token works only with the `api_key` that asked for it. If the app lets
you choose the key, use a long random one, and open the app over HTTPS or on `localhost`.
