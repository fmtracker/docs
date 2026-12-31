---
title: Profiles and playlists
description: Set up a profile, follow people and share playlists.
---

## Edit a profile

[`PATCH /v1/me`](../../api/operations/updateme/) needs a session token and changes only what you send:

| Field | Value |
|---|---|
| `username` | Can change 5 times a day. The old name is free for anyone at once, and links to it stop working |
| `display_name` | Up to 50 characters |
| `about` | Up to 10,000 characters |
| `accent` | `default`, `banner`, `cover`, `week` or a color such as `#ffb454`. Pure black and pure white are refused. With `cover` or `week` the profile has no `accent_color` but an `accent_from`, and the app reads the color off the cover of what plays, or off the top albums of the last 7 days |
| `layout` | The blocks of the profile in their order, such as `[{"type": "shelf", "width": "half"}]`. Each is there once, and an empty list goes back to the standard ones. With `"visibility": "me"` nobody else gets the block, nor the pins, eras, text, shouts, loves or list of playlists it shows. Blocks made of plays only leave the layout: the plays stay readable |
| `background_blur` | `true` blurs the background behind what is written |
| `theme` | How it looks. See [below](#choose-a-theme) |
| `is_private` | `true` hides the profile from everyone else |

`PUT /v1/me/avatar`, `PUT /v1/me/banner` and `PUT /v1/me/background` take a JPEG, PNG, WebP or GIF image of at most 2 MB as the body. It can be animated. The server does
not look into images. An app that sets a banner works out its color and sends it as `banner_color`.

:::caution[Sanitize the about text]
The API returns `about` exactly as the user typed it, Markdown and HTML included. Sanitize it before you show
it as HTML.
:::

## Choose a theme

`theme` in [`PATCH /v1/me`](../../api/operations/updateme/) sets how the profile looks, such as
`{"font": "serif", "corners": "round", "texture": "dots", "cards": "glass"}`. All four parts are needed. `font` can also be the name of a
font of [Google Fonts](https://fonts.google.com), such as `Playfair Display`. The website shows it, and leaves out fonts of symbols. For the
other parts there is a fixed set of choices.

[`PUT /v1/me/theme`](../../api/operations/copytheme/) with `{"from": "ada"}` takes over the theme and the color of someone else's profile. The
copy names who made it, as `by`, until its user changes it.

## Put a card on your own page

`https://fm.elisiei.cc/user/{username}/card.svg` is a picture of what someone plays or played last, in their theme. It works in a README on GitHub:

```md
[![What I play](https://fm.elisiei.cc/user/ada/card.svg)](https://fm.elisiei.cc/user/ada)
```

Discord shows no SVG, so send it `card.png` there. That one is always in the standard font, and leaves out a title or name in a script the font
does not have, such as Japanese. Discord keeps the picture it got for an address: add something new, such as `?2`, for another song.

A private profile has no card.

## Pin albums and a track

`PUT /v1/me/pins` puts up to 12 albums in an order and one track on the profile, each with a note of up to 300
characters. It replaces all pins there were. `GET /v1/users/{username}/pins` returns them.

## Name eras of your history

[`POST /v1/me/eras`](../../api/operations/addera/) names a stretch of days, such as `{"title": "The shoegaze winter", "from": "2019-12-01", "to": "2020-03-01"}`.
Both days belong to it, and without `to` it goes on. A note, a color and a banner are optional. A profile has up to 30.

[`GET /v1/users/{username}/eras`](../../api/operations/listeras/) lists them, latest first, with the plays and the three top albums of each. Send
`tz` for the time zone the days are in.

## List milestones

[`GET /v1/users/{username}/milestones`](../../api/operations/listmilestones/) returns the plays that were round numbers, such as someone's
1,000th, and how many plays the next one takes.

## Show badges

What someone plays earns them badges, such as a streak of 365 days or 1,000 plays of one artist. They are worked out at most once an hour.
Owners of the site have the `developer` badge, and accounts created on 25 or 26 December 2026, by UTC, have `beta`.
[`PUT /v1/me/badges`](../../api/operations/showbadges/) chooses those for the profile, such as `{"shown": ["streak", "early"]}`. Until then
the first three show, and an empty list shows none.

[`GET /v1/users/{username}/badges`](../../api/operations/listbadges/) returns those, and the others too when the user asks.

## Leave shouts

Signed-in users can leave [shouts](../../api/operations/shout/) of up to 1000 characters on a profile, 30 an hour. The writer and the
owner of the profile can delete them. A private user cannot shout at others.

With `"item": {"kind": "tracks", "id": 1}` a shout carries a track, or an album with `albums`. The text may then be empty.

## See what two people share

[`GET /v1/users/{username}/shared`](../../api/operations/showshared/) says how many artists you and someone else both play, with up to six
of them, and suggests the track they play most that you never played or loved. When either of you is private there is no answer.

## Follow people

`PUT /v1/me/following/{username}` follows someone, and `DELETE` stops it.
[`GET /v1/me/following/activity`](../../api/operations/followingactivity/) says what each of them plays now or played last. Private users
are missing from every list and count.

## Share a playlist

A playlist holds up to 1000 tracks, each once.

1. [Create the playlist](../../api/operations/createplaylist/) with `POST /v1/me/playlists`.
2. [Create an invitation](../../api/operations/invitetoplaylist/) with `POST /v1/playlists/{id}/invite`. The answer holds a key. A new key ends the
   old one.
3. Whoever sends that key to [`POST /v1/playlists/{id}/members`](../../api/operations/joinplaylist/) can add, move and remove tracks.

A private playlist shows only to its owner, its members and whoever has the key. One user can have 200
playlists, and a playlist 50 members.
