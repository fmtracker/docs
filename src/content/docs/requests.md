---
title: Requests and errors
description: Units, pages, error codes, rate limits and caching.
---

## Formats

Requests and responses under `/v1` are JSON with `snake_case` names, except for images, files and streams.

- Times are Unix seconds, such as `1766700000`.
- Durations end in `_ms` and are milliseconds.
- `tz` takes an IANA time zone, such as `Europe/Rome`. The default is UTC.
- `from` is inclusive and `to` is exclusive.
- Avatars, banners and covers come as paths. Put the server address in front of them.

Track lengths are not always known. Totals count such plays in `unknown_duration_plays`, and
`listening_ms` leaves them out.

## Pages

[History](../api/operations/history/) returns a `next` value. Send it back as `before` to get the next page. It is `null` on
the last page.

```sh
curl "$FMTRACKER/v1/users/ada/scrobbles?limit=200&before=$NEXT"
```

Top lists take `limit` and `offset` instead.

## Errors

A failed request under `/v1` has a code for your program and a message for you:

```json
{ "error": { "code": "not_found", "message": "no such user" } }
```

The codes are `invalid_request`, `unauthorized`, `forbidden`, `not_found`, `username_taken`, `conflict`,
`too_large`, `rate_limited` and `internal`. Test the code, not the message.

The compatible routes use the error format of their own protocol. OAuth routes return
`{"error", "error_description"}`.

## Rate limits

The server counts reads without a user's token per address and minute:

| Read | `api.femme.elisiei.cc` | Default on your own server |
|---|---|---|
| Without a token or key | 1200 a minute | 120 a minute |
| With an API key | 1200 a minute | 600 a minute |
| With a user's token | none | none |

More keys from one address do not raise the limit. A bot or a server-rendered website calls from one
address, so all of its users share one limit. Cover art is not counted.

Each counted read says where you stand:

| Header | Meaning |
|---|---|
| `X-RateLimit-Limit` | reads allowed per minute |
| `X-RateLimit-Remaining` | reads left in this minute |
| `X-RateLimit-Reset-In` | seconds until the count starts over |
| `Retry-After` | on a refused read, seconds to wait |

A browser that read an address without a token can still show the old headers later. Ignore them when you
send a token.

## Caching

A successful `GET` of `/v1` or `/2.0/` has an `ETag`, except for art, exports and streams. Send its value back as
`If-None-Match`. While nothing has changed, the answer is an empty `304`.

A `304` saves the download, but it still counts as a read. Browsers do this by themselves.

## Calls from a browser

A page on another origin can call the API only when the server sets
[`FEMME_CORS_ORIGIN`](../self-hosting/#settings). The two ListenBrainz submission routes accept every origin.

`api.femme.elisiei.cc` does not set it, so call that server from your backend, not from a page.
