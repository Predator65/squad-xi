# Squad XI

A bilingual community app for FC Mobile fans. Build a starting XI, share it with friends and compare players side by side. Switch between English and Turkish, with light, dark and system themes.

![Squad XI community feed with a 4-3-3 formation](docs/community.png)

## Inside the app

| Player comparison | Private chat | Profile |
| --- | --- | --- |
| ![Compare two strikers](docs/players.png) | ![Chat with a friend](docs/messages.png) | ![Customize a profile](docs/profile.png) |

- Swap players in a 4-3-3 formation and compare two squads by position.
- Post your lineup, comment, like and bookmark squads.
- Exchange messages after accepting a friend request. Block or report users from their profiles.
- Customize your avatar, bio and profile colors. The interface respects reduced motion preferences.

## Run the demo

From the project root run

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [Squad XI](http://127.0.0.1:4173/?demo). No build step or account is required. Demo posts, messages and reports stay in your browser. The 33 player cards use illustrative ratings and stats.

## Connect your own Firebase project

1. Register a Firebase web app, enable email/password Authentication and create the default Firestore database.
2. Review [the rules](firestore.rules) and deploy them with `firebase deploy --only firestore:rules --project PROJECT_ID`.
3. For local development, create an ignored `firebase-local.js` file that exports the Firebase web config object as its default export. For hosting, set the public web config in `firebase-config.js`. Keep service account credentials out of the client.
4. Open the root URL without `?demo`. Test friend requests and messages with two accounts.

To test the rules, run a Firestore emulator for project `demo-squadxi` on localhost port 8197 with the included rules, then run `node tests/firestore.mjs` using Node 18 or later.

## Scope

Signed-in users can read profiles, friend lists and the community feed. The app displays the latest 100 posts. Bookmarks stay on the device. Reports require manual review in Firestore. Before a public service launch, add moderation tools, rate limits and pagination for profiles and chats.

Independent fan project. No affiliation with EA. [Manrope font license](fonts/LICENSE).
