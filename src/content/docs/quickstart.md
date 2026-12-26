---
title: Quickstart
description: Create an account, send a play and read it back with curl.
---

You need `curl` and `jq`.

```sh
export FMTRACKER=https://api.femme.elisiei.cc
```

## 1. Create an account

Put your own name and password in place of `<name>` and `<password>`:

```sh
SESSION=$(curl -s "$FMTRACKER/v1/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"username":"<name>","password":"<password>"}' | jq -r .token)
```

A username has 2 to 32 letters, digits, `_` or `-`. A password has 8 to 128 bytes. If you already have an
account, send the same body to `/v1/auth/login`.

The answer holds a session token. It can do everything you can, so keep it out of players and scripts.

## 2. Create an API token

An API token can submit plays and read, but it cannot change your account.

```sh
TOKEN=$(curl -s "$FMTRACKER/v1/me/tokens" \
  -H "Authorization: Bearer $SESSION" \
  -H 'Content-Type: application/json' \
  -d '{"name":"quickstart"}' | jq -r .token)
```

The server shows a token only once. Save it now.

## 3. Send a play

```sh
curl "$FMTRACKER/v1/scrobbles" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"scrobbles":[{"artist":"Portishead","title":"Roads","album":"Dummy","listened_at":'"$(date +%s)"'}]}'
```

```json
{
  "accepted": 1,
  "duplicates": 0,
  "ignored": 0,
  "results": ["accepted"],
  "covers_refused": 0
}
```

## 4. Read it back

Public profiles need no token.

```sh
curl "$FMTRACKER/v1/users/<name>/scrobbles?limit=1"
curl "$FMTRACKER/v1/users/<name>/top/artists"
```

## Next steps

- [Authentication](../authentication/) explains which token to use where.
- [Submit plays](../guides/submit-plays/) covers now playing, batches and retries.
- [Players and scrobblers](../connect/players/) records plays without any code.
