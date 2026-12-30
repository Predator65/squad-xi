[![Squad XI — Build your XI. Compare. Share.](docs/cover.png)](https://predator65.github.io/squad-xi/?demo)

# Squad XI

[Open Squad XI](https://predator65.github.io/squad-xi/) · [Try the demo without signing up](https://predator65.github.io/squad-xi/?demo)

Build a starting XI, compare players and share your lineup with other FC Mobile fans. Join conversations across 11 leagues in English or Turkish.

### On mobile

| Community | Squad builder | Player comparison |
| --- | --- | --- |
| ![Feed with league filters](docs/feed.png) | ![Edit a starting XI](docs/squad.png) | ![Compare two strikers](docs/players.png) |

### On desktop

![Community feed with a 4-3-3 formation and player duel](docs/community.png)

### Friends and profiles

<p align="center">
  <img src="docs/messages.png" width="32%" alt="Private chat between demo accounts">
  <img src="docs/profile.png" width="32%" alt="Profile and theme settings">
</p>

- Swap players in a 4-3-3 formation and compare two squads by position.
- Post your lineup, comment, like and bookmark squads.
- Exchange messages after accepting a friend request. Block or report users from their profiles.
- Customize your avatar, bio and profile colors. The interface respects reduced motion preferences.

## Run the demo

From the project root run

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [Squad XI](http://127.0.0.1:4173/?demo). No build step or account is required. Demo posts, messages and reports stay in your browser. The 33 cards use selected [RenderZ](https://renderz.app/) editions. Per-card links are available in the player comparison view. Stats are snapshots. Squad averages are simple arithmetic means.

## Connect your own Firebase project

1. Register a Firebase web app, enable email/password Authentication and create the default Firestore database.
2. Review [the rules](firestore.rules) and deploy them with `firebase deploy --only firestore:rules --project PROJECT_ID`.
3. For local development, create an ignored `firebase-local.js` file that exports the Firebase web config object as its default export. For hosting, set the public web config in `firebase-config.js`. Keep service account credentials out of the client.
4. Open the root URL without `?demo`. Test friend requests and messages with two accounts.

To test the rules, run a Firestore emulator for project `demo-squadxi` on localhost port 8197 with the included rules, then run `node tests/firestore.mjs` using Node 18 or later.

## Scope

Signed-in users can read profiles, friend lists and the community feed. The app displays the latest 100 posts. Bookmarks stay on the device. Reports require manual review in Firestore. Before a public service launch, add moderation tools, rate limits and pagination for profiles and chats.

Independent fan project. No affiliation with EA. [Manrope font license](fonts/LICENSE).
