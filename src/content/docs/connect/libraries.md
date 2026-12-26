---
title: Libraries
description: Clients for JavaScript, TypeScript and Go.
---

Both clients have no dependencies outside the platform. They never retry, treat redirects as errors and time out
after 30 seconds unless you say otherwise.

## JavaScript and TypeScript

[libjs](https://github.com/fmtracker/libjs) runs in Node 22 and later, Deno, Bun, browsers and edge workers. It is not on npm
yet, so build it from source:

```sh
git clone https://github.com/fmtracker/libjs
cd libjs && npm install && npm run build
cd ../my-app && npm install ../libjs
```

```ts
import { Client, FmtrackerError } from '@fmtracker/libjs';

const client = new Client('https://api.femme.elisiei.cc', { token });

await client.submitScrobbles([
  { artist: 'Portishead', title: 'Roads', listened_at: new Date() },
]);

for await (const scrobble of client.scrobbles('ada')) {
  console.log(scrobble.artist.name, scrobble.track.title);
}

try {
  await client.profile('nobody');
} catch (error) {
  if (!(error instanceof FmtrackerError && error.is('not_found'))) throw error;
}
```

## Go

```sh
go get github.com/fmtracker/libgo
```

The package of [libgo](https://github.com/fmtracker/libgo) is called `fmtracker`:

```go
import fmtracker "github.com/fmtracker/libgo"

client, err := fmtracker.NewClient("https://api.femme.elisiei.cc", fmtracker.WithToken(token))
if err != nil {
	return err
}

_, err = client.SubmitScrobbles(ctx, fmtracker.Submission{
	Artist:     "Portishead",
	Title:      "Roads",
	ListenedAt: fmtracker.Timestamp{Time: started},
})

for scrobble, err := range client.Scrobbles(ctx, "ada", fmtracker.HistoryOptions{}) {
	if err != nil {
		return err
	}
	fmt.Println(scrobble.Artist.Name, scrobble.Track.Title)
}
```

`errors.Is(err, fmtracker.ErrNotFound)` matches a missing or private user.

## Many users, one client

In both clients, `withToken` (`WithToken` in Go) returns a copy for another user. A program that serves many accounts can
make one per call.

## Another language

Generate a client from the [OpenAPI document](https://github.com/fmtracker/femme/blob/main/openapi/openapi.yaml). Every server also
has it at `/openapi.yaml`.
