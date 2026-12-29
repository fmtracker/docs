---
title: Run a server
description: Run femme with Docker, and every setting it reads.
---

femme needs PostgreSQL with the `pg_trgm` extension. Development and tests use PostgreSQL 17. The database user
needs `CREATE` on the database, because the migration adds the extension.

## Start with Docker

1. Build the image:

   ```sh
   git clone https://github.com/fmtracker/femme && cd femme
   docker build -t femme .
   ```

2. Write the settings to `.env` as `NAME=value`, without quotes. Inside a container, `127.0.0.1` is the container itself, so
   use an address that reaches PostgreSQL from there.

   ```ini
   FEMME_DATABASE_URL=postgresql://femme:PASSWORD@db.example.org/femme
   FEMME_PUBLIC_URL=https://api.example.org
   FEMME_TRUST_PROXY=1
   ```

3. Apply the migrations. Do this again after each update, because the server refuses to start without them.

   ```sh
   docker run --rm --env-file .env femme migrate
   ```

4. Start the server and the worker:

   ```sh
   docker run -d --restart unless-stopped --env-file .env -p 127.0.0.1:5882:5882 -v femme:/data femme
   docker run -d --restart unless-stopped --env-file .env femme worker
   ```

5. Put a reverse proxy with TLS in front of port 5882, then check that the server answers:

   ```sh
   curl https://api.example.org/healthz
   ```

The worker gets metadata from MusicBrainz, works out recommendations and runs imports. Where a host cannot pass an argument, set
`FEMME_COMMAND=worker` or `FEMME_COMMAND=migrate`.

:::caution
Behind a reverse proxy, set `FEMME_TRUST_PROXY=1`. Without it, every visitor has the proxy's address and shares one
rate limit. Without a proxy, leave it at `0`, or visitors can choose their own address.
:::

## Settings

| Variable | Default | Meaning |
|---|---|---|
| `FEMME_DATABASE_URL` | required | PostgreSQL address |
| `FEMME_LISTEN` | `127.0.0.1:5882` | Address to listen on |
| `FEMME_DB_POOL` | `16` | Database connections |
| `FEMME_PUBLIC_URL` | unset | This server's address as clients see it. Without it, Last.fm responses have no images or links |
| `FEMME_WEB_URL` | unset | Website with the sign-in pages `/oauth/authorize`, `/oauth/device` and `/connect/lastfm` |
| `FEMME_CORS_ORIGIN` | unset | Origin that may call the API from a browser. `*` allows all |
| `FEMME_TRUST_PROXY` | `0` | `1` takes the client address from `X-Forwarded-For` |
| `FEMME_ANON_RATE` | `120` | Reads per minute and address without a token. `0` is no limit |
| `FEMME_KEY_RATE` | `600` | Reads per minute and address with an API key. `0` is no limit |
| `FEMME_TIDAL_CLIENT_ID` | unset | Tidal app for [cover art](#cover-art), from [developer.tidal.com](https://developer.tidal.com) |
| `FEMME_TIDAL_CLIENT_SECRET` | unset | Secret of that app |
| `FEMME_SPOTIFY_CLIENT_ID` | unset | Spotify app that searches for cover art |
| `FEMME_SPOTIFY_CLIENT_SECRET` | unset | Secret of that app |
| `FEMME_SPOTIFY_STATE` | unset, `/data/state.json` in Docker | File that keeps Spotify results and the search count across restarts |
| `FEMME_DEEZER_URL` | `https://api.deezer.com` | Deezer |
| `FEMME_ITUNES_URL` | `https://itunes.apple.com` | iTunes |
| `FEMME_TIDAL_AUTH_URL` | `https://auth.tidal.com` | Tidal sign-in |
| `FEMME_TIDAL_API_URL` | `https://openapi.tidal.com/v2` | Tidal |
| `FEMME_CAA_URL` | `https://coverartarchive.org` | Cover Art Archive |
| `FEMME_MB_MIRROR_URL` | unset | Your own MusicBrainz mirror |
| `FEMME_MB_PUBLIC_URL` | `https://musicbrainz.org` | Public MusicBrainz |
| `FEMME_MB_MIN_INTERVAL_MS` | `1100` | Time between requests to MusicBrainz |

## Cover art

The server looks for album and artist images in this order, and shows a placeholder when none has one:

1. Spotify, for albums played by someone with a connected Spotify account. This needs no credentials here.
2. Deezer.
3. Tidal, if you set `FEMME_TIDAL_CLIENT_ID` and `FEMME_TIDAL_CLIENT_SECRET`.
4. iTunes, for albums. This needs no credentials.
5. The Cover Art Archive, for albums with an id at MusicBrainz.
6. A Spotify search, if you set `FEMME_SPOTIFY_CLIENT_ID` and `FEMME_SPOTIFY_CLIENT_SECRET`.

Owners can re-fetch one cover, or all of them, in the dashboard of the website.

:::caution
Spotify can block an app for about a day when it searches too much, so femme makes at most 200 searches in 24 hours. Keep
that count across restarts: mount a volume on `/data` in Docker, or set `FEMME_SPOTIFY_STATE` elsewhere. Each server process
counts on its own, so run only one.
:::

### Moving from liebe

Cover art used to need a separate service, liebe. Give the server its values under these names, run `femme migrate`, and stop
liebe once the new version runs:

| liebe | femme |
|---|---|
| `APPLE_MUSIC_TOKEN` | Not needed, Apple Music is no longer asked |
| `SPOTIFY_CLIENT_ID` | `FEMME_SPOTIFY_CLIENT_ID` |
| `SPOTIFY_CLIENT_SECRET` | `FEMME_SPOTIFY_CLIENT_SECRET` |
| `LIEBE_STATE` | `FEMME_SPOTIFY_STATE`. Keep the file, or in Docker mount liebe's volume on `/data` |
| `LIEBE_ADDR`, `LIEBE_CORS_ORIGINS` | Not needed |

Remove `FEMME_LIEBE_URL`.

## Images in a bucket

femme keeps avatars, banners and covers in the database. To keep them in an S3-compatible bucket, give the server and the
worker the same values:

| Variable | Default |
|---|---|
| `FEMME_S3_ENDPOINT` | unset |
| `FEMME_S3_BUCKET` | unset |
| `FEMME_S3_REGION` | `us-east-1` |
| `FEMME_S3_ACCESS_KEY_ID` | unset |
| `FEMME_S3_SECRET_ACCESS_KEY` | unset |

Set all of them except the region, or femme does not start. The key needs to read, write and delete objects. The bucket
can stay private.

:::caution
The worker moves existing images to the bucket, and nothing moves them back. Back up the bucket along with the database.
:::

## Sign-in pages

OAuth needs a website that serves the consent pages. [ahorn](https://github.com/fmtracker/ahorn#sign-in-pages), the Discord bot,
serves `/oauth/authorize` and `/oauth/device` when `AHORN_WEB_LISTEN` is set. It does not serve `/connect/lastfm`.

## Open streams

Each [live stream](../guides/live-now-playing/) is an open file. femme holds up to 4000 of them, and fewer when `ulimit -n` is below
4700.
