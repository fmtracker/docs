---
title: Authentication
description: The four kinds of token, what each may do, and how to send them.
---

Most reads of public data need no token. Everything else takes one in the `Authorization` header:

```http
Authorization: Bearer <token>
```

## Kinds of token

| Token | Where it comes from | What it may do | Lasts |
|---|---|---|---|
| Session | [`POST /v1/auth/login`](../api/operations/login/) | Everything, including account management | 30 days |
| API token | [`POST /v1/me/tokens`](../api/operations/createtoken/) | Submit plays, read | Until revoked |
| App token | [OAuth](../guides/sign-in-users/) | What its scopes allow | Until revoked |
| Last.fm session key | [Last.fm sign-in](../connect/lastfm/) | Submit plays, read | Until revoked |

Use an API token for your own players and scripts. Use OAuth when other people sign in to your app. Never
ask them for their password.

API tokens and session keys read your profile even when it is private. They do not reach account settings,
[recommendations](../api/operations/recommendations/) or [neighbours](../api/operations/neighbours/).

Changing the password signs out everything else. `DELETE /v1/me/tokens/{id}` revokes one token, and it stops
working at once.

## Other protocols

The same tokens work on the compatible routes, in the form that each protocol expects:

| Routes | How to send the token |
|---|---|
| `/v1` | `Authorization: Bearer <token>` |
| `/1` and `/webscrobbler` | `Authorization: Token <token>` |
| `/2.0/` | the `sk` parameter |

## API keys

An API key is the `client_id` of an app that you
[registered](../guides/sign-in-users/#register-your-app). It is public and identifies the app, not a user. Send it as
`X-Api-Key` or `api_key` on reads without a token to get a [higher rate limit](../requests/#rate-limits).

## Private profiles

A private profile looks like a missing one. Reads answer `404` unless the token may read the profile.
