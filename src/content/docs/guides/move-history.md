---
title: Export and import history
description: Take your data out, or bring it from Last.fm, Spotify, Apple Music, ListenBrainz or another server.
---

An import needs a session token. An export also takes an app token with the scope `read:private`.

## Export everything

```sh
curl -H "Authorization: Bearer $SESSION" "$FMTRACKER/v1/me/export" -o fmtracker.jsonl
```

The file has one JSON object per line: your plays, loves, corrections, covers, pictures, the shouts you wrote,
whom you follow, your playlists, your pins and your eras. An import skips the last six.

## Import a file

| From | What to send |
|---|---|
| FmTracker | The export |
| ListenBrainz | The files in `listens/` of the ZIP archive, joined: `cat listens/*/*.jsonl > history.jsonl` |
| Spotify | Each `Streaming_History_Audio_*.json` of the extended streaming history |
| Apple Music | `Apple Music - Play History Daily Tracks.csv`, from the data Apple sends you |
| Last.fm | The file of an [export tool](#from-lastfm) |
| Anything else | One JSON object per line with `artist`, `title` and `listened_at`, and optionally `album`, `album_artist`, `duration_ms` and `played_ms` |

```sh
curl -H "Authorization: Bearer $SESSION" --data-binary @history.jsonl "$FMTRACKER/v1/me/imports"
```

The answer has an `id`. The server works in the background, and
[`GET /v1/me/imports/{id}`](../../api/operations/getimport/) shows how far it is. `finished_at` is `null` until it is done.

A file has at most 32 MB and 500,000 entries. Split a larger one that has one object per line:

```sh
split -C 30M history.jsonl part-
```

Sending a file again adds nothing. A play from another service within 30 seconds of the same track counts as the same
play. From Spotify, the import leaves out plays under 30 seconds, podcasts and private sessions.

Apple's file has the hour of a play but not the minute, so the import makes one up. It cannot recognize a play that
another service already recorded. Do not import the same months from both.

## From Last.fm

[ezcrobbler](https://github.com/fmtracker/ezcrobbler) imports a Last.fm profile from the terminal. It shows progress and
resumes where it stopped. You need a Last.fm [API key](https://www.last.fm/api/account/create), and the
profile must not hide its recent listening.

```sh
go run github.com/fmtracker/ezcrobbler@latest
```

You can also import a file from a tool that other people run:

- [lastfm.ghan.nl/export](https://lastfm.ghan.nl/export/) and [mainstream.ghan.nl](https://mainstream.ghan.nl/export.html)
  keep the exact time. Pick **Scrobbles** and **CSV**. Pick **JSON** for loved tracks, or for a history without any
  album.
- [lastfm-to-csv](https://benjaminbenben.com/lastfm-to-csv/) keeps only the minute.

Use the file of one tool, not of both.
