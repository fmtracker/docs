---
title: Sign users in to your app
description: Register an app and get tokens with OAuth 2.0, without a client secret.
---

Your app gets a token for each user through OAuth 2.0. There is no client secret, so you have nothing to
hide in a program.

- Web and desktop apps use the [authorization code flow](#authorization-code-flow) with PKCE.
- Bots, TVs and terminal players use the [device flow](#device-flow).

## Register your app

Send this once, with a session token:

```sh
curl "$FMTRACKER/v1/me/apps" \
  -H "Authorization: Bearer $SESSION" \
  -H 'Content-Type: application/json' \
  -d '{"name":"My app","redirect_uris":["https://app.example.com/callback"]}'
```

The answer holds the `client_id`. It is public and is also your [API key](../../authentication/#api-keys).

A redirect address is `https`, `http://127.0.0.1` or `http://[::1]` with any port, or a reverse-domain scheme such as
`com.example.app:/callback`. Leave `redirect_uris` out for the device flow only. An account can have 10 apps, and an app
5 redirect addresses.

## Scopes

| Scope | Allows |
|---|---|
| `scrobble` | submitting plays, loving music and setting the user's own covers |
| `read:private` | reading the user's private data, such as recommendations |

Separate two scopes with a space. No scope reaches account management.

## Authorization code flow

1. Create a random `state` and a random `code_verifier`. Keep both until the user comes back.

2. Send the browser to `/oauth/authorize`. `code_challenge` is the SHA-256 of the verifier in base64url without
   padding.

   ```text
   https://api.femme.elisiei.cc/oauth/authorize
     ?response_type=code
     &client_id=<client_id>
     &redirect_uri=https://app.example.com/callback
     &scope=scrobble
     &state=<state>
     &code_challenge=<challenge>
     &code_challenge_method=S256
   ```

3. The user approves, and the browser returns to your redirect address with `code` and `state`. Stop if `state` is not
   the one you made. If the user refused, the address has `error=access_denied` instead.

4. Exchange the code within 10 minutes. A code works once.

   ```sh
   curl "$FMTRACKER/oauth/token" \
     -d grant_type=authorization_code \
     -d client_id=$CLIENT_ID \
     -d code=$CODE \
     -d redirect_uri=https://app.example.com/callback \
     -d code_verifier=$VERIFIER
   ```

## Device flow

1. Ask for a code:

   ```sh
   curl "$FMTRACKER/oauth/device_authorization" -d client_id=$CLIENT_ID -d scope=scrobble
   ```

2. Show the user `verification_uri` and `user_code`. `verification_uri_complete` has the code in it, for a link or a
   QR code.

3. Ask for the token every `interval` seconds, which is 5, until the code expires after 10 minutes:

   ```sh
   curl "$FMTRACKER/oauth/token" \
     -d grant_type=urn:ietf:params:oauth:grant-type:device_code \
     -d client_id=$CLIENT_ID \
     -d device_code=$DEVICE_CODE
   ```

| Error | What to do |
|---|---|
| `authorization_pending` | keep asking |
| `slow_down` | add 5 seconds to the interval |
| `access_denied` | stop, the user refused |
| `expired_token` | start again |

## Use and revoke the token

Send `access_token` as `Authorization: Bearer <token>`. It lasts until the user or your app revokes it, so there is no
refresh token. When a user signs out, revoke it:

```sh
curl "$FMTRACKER/oauth/revoke" -d token=$ACCESS_TOKEN
```

[libjs and libgo](../../connect/libraries/) do both flows for you, including the polling.
