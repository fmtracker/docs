---
title: Fix your history
description: Edit a play, always correct a name, or delete plays.
---

All of these need a session token.

## Edit one play

[`PATCH /v1/scrobbles/{id}`](../../api/operations/editscrobble/) gives one play other names. Fields that you leave out stay as they are, and an
empty `album` takes the play off its album.

If the player sends the play again, the server stores it again under its old names. Use a correction to change those too.

## Always correct a name

[`POST /v1/me/corrections`](../../api/operations/addcorrection/) replaces the name of an artist, album or track in past and new plays. Deleting a
correction does not bring the old names back.

## Delete plays

:::danger
The server deletes plays for good. [Export your history](../../guides/move-history/#export-everything) first.
:::

[`DELETE /v1/scrobbles`](../../api/operations/deletescrobbles/) deletes all plays that match every filter:

```sh
curl -X DELETE -H "Authorization: Bearer $SESSION" "$FMTRACKER/v1/scrobbles?artist=12&source=import"
```

At least one filter is needed. `DELETE /v1/scrobbles/{id}` deletes a single play.

## Artists with several names

The server joins names such as "Ke$ha" and "Kesha" into one artist for everyone when MusicBrainz knows them as the
same. The old name and the old id go on finding the artist. You cannot opt out, but a correction can give
the artist another name for you.
