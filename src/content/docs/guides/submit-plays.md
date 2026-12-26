---
title: Submit plays
description: Send now playing, scrobbles and covers from a player.
---

A player does two things. It says what is playing, and it submits each play that lasted long enough. Both
need a token that may scrobble.

## Say what is playing

Send [`PUT /v1/now-playing`](../../api/operations/setnowplaying/) when a track starts or resumes:

```sh
curl -X PUT "$FMTRACKER/v1/now-playing" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"artist":"Portishead","title":"Roads","album":"Dummy","duration_ms":304000}'
```

Send `DELETE /v1/now-playing` when the music stops.

## Submit a play

Submit a play when the track is longer than 30 seconds and the user played half of it or 4 minutes,
whichever comes first. Count only the time spent playing, not pauses.

[`POST /v1/scrobbles`](../../api/operations/submitscrobbles/) takes 1 to 1000 plays:

```json
{
  "scrobbles": [
    {
      "artist": "Portishead",
      "title": "Roads",
      "album": "Dummy",
      "listened_at": 1766700000,
      "duration_ms": 304000,
      "played_ms": 304000,
      "client": "my player"
    }
  ]
}
```

`listened_at` is when playback started. Only `artist`, `title` and `listened_at` are required.

When you send both `duration_ms` and `played_ms`, the server applies the rule above itself.

## Read the result

`results` has one entry per play, in the order you sent them:

| Result | Meaning |
|---|---|
| `accepted` | stored |
| `duplicate` | already there |
| `too_short` | played for less than the rule asks |
| `bad_artist`, `bad_track` | the name is empty or unusable |
| `too_old` | before October 2002 |
| `too_new` | more than 10 minutes in the future |

## Retry safely

Sending a play twice stores it once. Write each play to disk before you send it, and try again after a network
failure or a `5xx` answer. Wait longer after each attempt. Do not retry a `400`, because the answer stays the same.

## Send your own covers

A player can send an image for music that no art source knows. Add `cover`, a base64 JPEG, PNG or WebP
image, to a play or to now playing. [`PUT /v1/me/covers/{track}`](../../api/operations/setcover/) takes the image itself as the body.

The cover shows on that user's plays of the track. Other users keep the usual art.

- An image is at most 1 MB, and one user's covers 100 MB.
- A user can send 500 new images an hour.
- A request keeps the first 50 covers. The server refuses a request over 2 MB as a whole.

The server stores a play even when it refuses the cover, and counts it in `covers_refused`.
