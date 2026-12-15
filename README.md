# Collaborative Focus-Group Whiteboard

A lightweight, self-hosted real-time whiteboard for **moderated group discussions**.
A moderator drives an encoded agenda; participants join from any browser and respond on their own
device; every response is aggregated live and exported as structured data.

> This repository contains the **framework plus sample placeholder content only**.
> Topic text, page text, and images are generic samples. Replace them with your own material
> before running an actual session.

---

## Why it exists

Paper sticky notes and generic survey tools both fail at the same thing: a live, moderated,
branching discussion where several people answer at once and the results need to be structured
immediately. This tool encodes the discussion guide directly into the software, so the research
design *is* the running instrument.

## Architecture

| Layer | Choice |
|---|---|
| Frontend | Single static page — vanilla HTML / CSS / JS, no framework, no build step |
| Backend | `Node.js` + `Express` (HTTP) |
| Realtime | `Socket.IO` (WebSocket, bidirectional) |
| State | In-memory per-session object — no database |
| Deployment | Local Node process; optionally exposed through a Cloudflare Tunnel |

```
participants (phones / laptops)  ─┐
                                  ├─ Socket.IO ─ Node.js + Express ─ in-memory session store
moderator (desktop / screen-share)┘
```

Moderator events (topic nav, page nav, publish/reveal, focus) broadcast to all clients;
participant responses stream back and are re-aggregated live. Session slots and a group field
(`all` / `tcm` / `nontcm`) let one engine drive different page flows that still roll up into
one export.

## Run it

```bash
npm install
npm start
# http://localhost:3456
```

Enter a session name and the PIN (default `8888`, see `server.js` → `sessionPin`).
Pick a role: **Participant**, **Moderator**, or **Audience** (screen-share projection view).

## Repository layout

| File | Purpose |
|---|---|
| `server.js` | HTTP server, Socket.IO events, session state, aggregation, export endpoints, version check |
| `agenda.js` | Topic list — `id`, `title`, `module`, `duration`, `group`, `objective`, `moderatorScript`, `displayItems` |
| `agenda-pages.js` | Page definitions keyed by topic id — questions, hints, follow-ups, `activity` config, `imageUrls` |
| `public/index.html` | Client app: login, role views, renderers for every activity type |
| `public/stimulus/` | Sample placeholder images, grouped by usage (`cover`, `logos`, `mood`, `vehicle`, `screenshots`, `playlist`, `reference`) |
| `public/playlist-cards/` | Sample placeholder cards used by the playlist grid renderer |

Image paths in `agenda-pages.js` are relative to `public/stimulus/`.

## Activity types

Defined declaratively in `agenda-pages.js` and rendered by `public/index.html`.
Adding a new activity means editing the config, not the framework.

| `type` | What participants do |
|---|---|
| `multi-select` | Pick up to N options from a list |
| `categorize-2zone` | Drag labels into left / right zones |
| `text-input` | Free-text answer |
| `text-list` | Submit several short text entries |
| `three-box` | Sort items across three boxes |
| `complex-eval` | Multi-part evaluation (labels, ratings, reasons) |
| `vote` | Vote on options |
| `rating-1-5` | 1–5 rating, optionally with labels |

Also included: real-time aggregation, per-page moderator notes, and one-click export to
**Markdown** (transcript-style) and **CSV** (UTF-8 BOM so Excel reads non-ASCII text correctly).

## Customising the content

1. Edit `agenda.js` for the topic sequence and grouping.
2. Edit `agenda-pages.js` for pages, questions and activity configs.
3. Drop your own images into `public/stimulus/` and update the `imageUrls` paths.
4. Adjust session slots / labels and the PIN in `public/index.html` and `server.js`.

The current data keeps the full structural shape (36 topics, 57 pages, all activity types)
so the framework can be exercised end to end, but every string is a generic sample.

## Notes

- State is in memory: restarting the process clears live session data. Export before shutting down.
- Clients poll `/api/version` and reload when `CLIENT_VERSION` / `BUILD_VERSION` change.
- `render.yaml` is a leftover deployment descriptor; the app runs fine as a plain local process.

License: ISC (see `package.json`).
