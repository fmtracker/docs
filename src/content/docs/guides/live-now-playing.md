---
title: Show live now playing
description: Follow what someone is listening to without polling.
---

[`GET /v1/users/{username}/now-playing`](../../api/operations/streamnowplaying/) is a stream of server-sent events. The first event
comes at once, and another follows within about a second of each change.

On a server that lets your website call it:

```js
const live = new EventSource('https://api.example.org/v1/users/ada/now-playing');

live.addEventListener('now_playing', (event) => {
  const playing = JSON.parse(event.data); // null when nothing plays
  document.querySelector('#now').textContent = playing
    ? `${playing.track.title} by ${playing.artist.name}`
    : 'Nothing playing';
});
```

The server needs your website in [`FEMME_CORS_ORIGIN`](../../self-hosting/#settings). `api.femme.elisiei.cc` does not set it,
so read its streams in your backend.

## Private profiles

A private profile needs an `Authorization` header, which `EventSource` in a browser cannot send. Use `fetch`
and read the body as it arrives, or use [libjs](../../connect/libraries/#javascript-and-typescript), which sends the token:

```ts
for await (const playing of client.watchNowPlaying('ada')) {
  show(playing);
}
```

The stream ends when the profile turns private, unless the token may read it.

## Limits

One address can hold 20 streams, and the server at most 4000. A comment line every 15 seconds keeps the
connection open.
