# Overlearn

Maths and computer science practice for adults. It opens on a problem at your level and keeps going, with a chess-style rating in each subject, and teaches the ideas with moving lessons.

Try it at https://overlearn.overboard.workers.dev

- `site/easy.js`, `sums.js`, `boards.js`, `proofs.js`: the problems, each with its answer and method. No page in them.
- `site/core.js`: skills, judging, ratings, what comes next, merging two devices.
- `site/views.js`: how each kind of problem looks and is answered. `site/app.js`: the app.
- `site/sketch.js`: the picture that draws itself after a mental maths or word problem, worked out from the question. A test checks each one against the answer.
- `site/books`: one file per textbook, chapter by chapter. `site/lessons`: the moving lessons and their player. Each has a `FORMAT.md`.
- `npm test` works every answer out again a different way, plays every bet 20,000 times and simulates learners at four levels.
- `node tools/pools.mjs --write` counts how many different problems each skill can make and lists the ones that never run out in `site/deep.js`, which puts the ∞ beside them. Run it after changing a book.
- `site/ask`: asking an AI about any problem or lesson, using your own key or your signed-in computer, and the pictures it makes. `brief.js` is what the AI is told, `check.js` looks a picture over before anyone sees it, `box.html` is the sealed frame it runs in (no network, no access to the page), `panel.js` is the chat. `node test/ask.mjs` runs it all in a browser against made-up AI companies; `node tools/trial.mjs` puts real questions to a real one.
- `site/vendor`: the AI companies' own libraries, each packed into one file by `node tools/vendor.mjs`.
- No build step: serve `site/` with the headers in `site/_headers`. Progress, keys and chats stay in your browser.

The page works out every answer; the AI only explains.


## Practice and Skills

The target starts mixed practice. The open book opens Skills, where you can search subjects, skills and saved lessons. Use the play icon in a subject to practise just that subject. The switch beside it includes or excludes the subject from mixed practice.

To choose several subjects, tap the filter in Skills or open **Settings → Practice mix**. Tap **Only** to practise one subject, then check any others you want. **Select all** restores the full mix. Changes apply to your next question.

## Chats and AI settings

Tap the speech bubble beside the progress chart to search questions, lessons and replies. **Pictures** opens the gallery. You can read saved chats without connecting an AI. While reading, use the sliders to change providers or the arrow to open the original question or lesson.

Use **Chats → +** for a separate conversation. It has no exercise attached and does not affect ratings. The layers button beside the message adds Lessons, Progress or Other chats to one question. Explicit requests also select matching sources as you type. Tap a source to turn it off before sending. The shortcut prompts send immediately.

The browser searches loaded lessons and saved chats locally. Only selected excerpts and progress summaries go to the active AI. Other chats exclude drafts, current or deleted threads, photos, handwriting and generated picture code. Recaps can quote answers, so the recap itself remains in the receiving chat. Totals cover the available records and the text supplied to the AI is bounded to the best matches. Retry reads the selected sources again.

Refreshing restores the open conversation in that tab. Unsent text stays in the tab until sent or cleared. An interrupted question waits for you to choose **Try again**. The shared link still opens the underlying exercise, with no chat content or credentials in it.

Use the **Settings** sliders to manage API keys or choose a program on your computer. The AI settings panel shows the selected provider. Hover over the sliders in a chat to check it without leaving the conversation. Run `npm ci` and `npm run test:chat` with Chrome installed to check navigation, provider switching, replies, pictures and handwriting on phone and desktop layouts.

## Ask with your ChatGPT or Claude account

On Overlearn, open **Settings → Use Codex or Claude Code**. Download the helper and run `node overlearn-local.mjs` in its folder, then open the setup link it prints. Each person runs a separate helper with their own account. The download only handles signed-in requests and serves no files. Rebuild it with `node tools/bundle-local.mjs` after changing the helper or tutor instructions.

The static site works with API keys as before. To run from this checkout with a private copy of the site as well, install Node.js 22 and a current [Codex CLI](https://developers.openai.com/codex/auth/) or [Claude Code](https://code.claude.com/docs/en/authentication). You only need the one you plan to use.

1. Run `codex login` and choose ChatGPT, or run `claude auth login` and sign in to Claude. Finish the provider’s own sign-in flow.
2. In the Overlearn folder, run `npm run local`. No build or npm install is needed. Keep the terminal open and its links private.
3. Open the link for your usual Overlearn site to keep the progress and chats in that browser. Choose **ChatGPT via Codex** or **Claude Code** and allow local network access if prompted. If the browser blocks the connection, open the private link instead and tap the chat bubble. The private address has separate browser storage.
4. Switch providers under the **Settings** sliders. The browser remembers the selection. The local pairing code lasts for this tab and this run of the helper. Press Ctrl+C to stop it.

The public page needs the matching version of `site/` and its `_headers` for pairing. The helper listens on 127.0.0.1 port 47831. Its random code travels in the link fragment and a request header. Browser requests must come from the private site, `https://overlearn.overboard.workers.dev`, `https://overboard.coach`, `https://overagain.app` or `https://overhandpoker.pages.dev`. Each site has its own setup link and browser storage. Overboard, Overagain and Overhand send their own conversation and tool descriptions. Only the browser runs the app’s tools. A setup link only offers a connection. No question is sent until you ask.

### From your phone over Tailscale

On a Linux computer running Tailscale with MagicDNS, use your own login email in place of the example.

```sh
OVERLEARN_TAILSCALE_LOGIN=me@example.org npm run local -- --tailscale
```

Open the printed setup link on a device signed in to the same Tailscale account. Confirm the computer name. Modern Chrome supports this through [local network access](https://developer.chrome.com/docs/modern-web-guidance/guides/security/local-network-access). The private site's HTTP link also works over the [encrypted Tailscale connection](https://tailscale.com/docs/how-to/set-up-https-certificates). Keep Tailscale on while asking. **Disconnect computer** forgets the name in the browser.

This mode binds only to the computer’s Tailscale IPv4 address. Each request requires a successful lookup of the actual TCP peer through the Linux Tailscale daemon. Only untagged devices of the exact configured login are accepted. Anyone using one of those devices can use the selected account on the host. Keep them locked. Do not put the helper behind a public proxy, tunnel or Funnel.

### What happens when you ask

The browser sends the question, current lesson or problem, conversation and any handwriting directly to your computer. The installed program sends them to its provider under your account’s usage limits. Overlearn checks the sign-in again for each answer, including any picture repairs. It never switches to a paid API key automatically. API keys you choose explicitly still go directly from the browser to their provider.

The helper uses the program’s default model, runs each request in a fresh temporary directory and returns the completed answer. Stop cancels the request. Provider credentials stay with the CLI. The helper keeps no chat database. Only use your own sign-in with the unmodified programs. See [Codex non-interactive mode](https://developers.openai.com/codex/noninteractive/) and [Claude Code authentication and credential use](https://code.claude.com/docs/en/legal-and-compliance).

Once the computer accepts a question, it can finish even if the tab sleeps or the network drops. Return to the same tab and conversation to pick it up. Stop is separate from Send. The helper checks the pairing, app origin and device on every read and keeps up to 96 completed results (16 MB total) in memory for up to six hours. Restarting the helper clears those results. Chat requests stay in the original tab. For a personal lesson, the browser stores the temporary request ID with its topic and chosen sources so My lessons can collect the result later. Reconnecting never resubmits the question.

Use the latest helper for background recovery. Direct API-key requests still depend on the browser. Browser tools and interactive picture checks need the page to run. Reloading during a multi-step tool sequence can interrupt it, since the app avoids automatically repeating edits or imports.

Run `node --test test/local.test.js` for the server, sign-in, cancellation and access tests. With Playwright and Google Chrome installed, run `node test/local-browser.mjs` and `node test/background.mjs` for the phone and desktop flows. These tests use simulated replies and need no paid account.

### My lessons and online sources

Tap the book with a plus sign in Skills or Chats to open **My lessons**. The same icon in a conversation takes your draft or latest question into the lesson editor. Enter a topic, optionally search English Wikipedia, then press Enter or tap the arrow to create a lesson. Only the topic field is sent to Wikipedia. Your selected AI receives that topic and the checked search excerpts. Lessons save automatically. Reopen **My lessons** to see what is still being written, resume a lesson or reuse its topic with the pen icon. Lessons and progress stay in this browser, separate from skill ratings. Remove them in My lessons. Chats have their own removal controls.

The same paired helper supports two additional catalogue requests. Overboard can download a public player archive from PGN Mentor and filter it in the browser. Overagain can request an eligible public-domain edition from Internet Archive after you select it. The helper checks the requesting app and the catalogue entry. It accepts neither arbitrary download URLs nor commands. Update the helper when updating these apps. Run `node tools/bundle-local.mjs` after changing its source and include the generated download in the release.

Run `node --test test/local.test.js test/library.test.js` to check the helper. The regular chat tests include simulated personal lessons. `LIVE_LESSON=1 node test/courses.mjs` also tests with a signed-in Codex and live Wikipedia.
