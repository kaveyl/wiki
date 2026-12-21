# Kaveyl Wiki – Changes

What each release changes for people who run Kaveyl Wiki. The newest release is at the top; notes under
“Upgrade notes” need attention before updating. Installation and updating: `INSTALLATION.md`.

## 0.2.26 (Beta) – 2026-12-21

Security update: the image is rebuilt with current security fixes. Nothing changes in how Kaveyl Wiki works.

### Upgrade notes
- Replace the image and restart. No database change.

### Security
- **Samba client libraries** (`smbclient`, used for backups to SMB shares) updated to Debian's fixed version
  `2:4.22.11+dfsg-0+deb13u3` (CVE-2026-125628, CVE-2026-151236, CVE-2026-125627, CVE-2026-125635).
- Base image `node:24-trixie-slim` refreshed (current Debian security updates; Node.js stays 24.24.0).

### Changed
- Updated libraries, among them the web server (Fastify 5.12.10) and dialogs and menus (Radix UI).

## 0.2.25 (Beta) – 2026-12-16

Maintenance and security update: libraries brought up to date. Nothing changes in how Kaveyl Wiki works.

### Upgrade notes
- Replace the image and restart. No database change.

### Security
- **nodemailer 10.6.7** (GHSA-2rr7-3r8j-j22f, GHSA-7j7x-qp4q-rwj3: certain unusual recipient addresses could be delivered
  to a different mailbox or domain than an address check reads). Both need spaces, comments or angle brackets in the
  address. Kaveyl Wiki rejects such addresses for accounts, invitations and sending pages by mail; only an
  administrator's own test mail is sent as typed. We found no way to exploit this through Kaveyl Wiki.

### Changed
- Updated libraries, among them the editor (TipTap 3.35), the web server (Fastify 5.12.9, `@fastify/static` 11) and
  the database driver (`better-sqlite3` 13.2.0).
- Italic text at the very start or end of bold text is now written with underscores (`**bold _italic_**` instead of
  `**bold *italic***`) when such a paragraph is edited. Both mean the same in Markdown; paragraphs you do not edit stay
  as they are.

## 0.2.24 (Beta) – 2026-12-14

Security update: the image is rebuilt with current security fixes. Nothing changes in how Kaveyl Wiki works.

### Upgrade notes
- Replace the image and restart. No database change.

### Security
- **Node.js 24.24.0** (security release of 2026-12-07, before 24.23.0).
- **Samba client libraries** (`smbclient`, used for backups to SMB shares) updated to Debian's fixed version
  `2:4.22.11+dfsg-0+deb13u2`.
- **css-what 8.1.0** (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff). It came with the HTML import but
  was never used there: Kaveyl Wiki does not evaluate CSS selectors from imported content.

## 0.2.23 (Beta) – 2026-12-08

The sidebar tree scrolls along while you drag. On GitHub this release also brings what 0.2.22 changed.

### Upgrade notes
- Replace the image and restart. No database change.

### Added
- **Sidebar tree** (from 0.2.22): right-click a folder with exactly one page in it → **Turn into a page**. The page takes
  the folder's place, links to it are updated.

### Fixed
- **Sidebar tree:** dragging a page, folder or source to the upper or lower edge of a long tree scrolls it.

## 0.2.22 (Beta) – 2026-12-07

A folder that is really just one page can become that page.

### Upgrade notes
- Replace the image and restart. No database change.

### Added
- **Sidebar tree:** right-click a folder with exactly one page in it → **Turn into a page**. The page takes the folder's
  place, links to it are updated. A folder's own page that is still empty (or has only its heading) does not count and goes
  to the trash. A folder with its own permissions or AI access rule is refused, as the page would lose them.

## 0.2.21 (Beta) – 2026-12-06

The check and its nightly message only report what is really new, and changes made at the same time keep their author.

### Upgrade notes
- Replace the image and restart. No database change.

### Changed
- **Nightly run:** orphaned attachments no longer send a message – they are only listed under Settings → Tools → Check.
- **Sidebar tree:** a folder with nothing in it but its own page has no arrow and is no longer bold. It stays a folder and
  gets both with its first page.

### Fixed
- **Moving a folder:** its access rules now follow at the same moment. Until now someone shut out could read it at the new
  place for a moment, while links were being repaired – and from then on, if the folder was moved again within that moment.
- **Check:** files a page embeds only as HTML (`<a href="plan.pdf">`, `<video src>`, `<object data>`) counted as orphaned
  and could be deleted from the report. They now count as used – also when a page is moved or encrypted.
- **Nightly run:** known findings were reported as new after an update that changed their wording (0.2.16 did). The first night after this update only
  notes what is there; the report under Settings → Tools → Check lists it.
- **Authors in the history:** creating, moving, copying, importing, restoring or deleting pages (and adding files) while the
  wiki was committing could record the change under the name of whoever had saved before. 0.2.20 fixed this for saving.
- **Saving:** a write that hangs (for example on a network folder) no longer blocks every other change of that source.
- **Backups:** the temporary copy of a backup from a network drive, made for browsing or restoring it, is removed after 10
  to 20 minutes without use instead of staying until the next night.
- **Check:** the report stopped at 200 findings per kind; deleting them moved the next ones up as new. It now counts all.

## 0.2.20 (Beta) – 2026-12-04

Two fixes for teams and for connecting a Git hoster. Nothing else changes for people using the wiki.

### Upgrade notes
- Replace the image and restart. No database change.

### Fixed
- **Saving a page while the wiki commits:** when someone saved a page at the very moment the wiki was committing another
  person's changes, the save could land in that person's version without naming its author. Such a save is now named in
  the version that contains it – as its author, with the other person as co-author – or gets a version of its own.
- **New Git repository on GitHub:** when GitHub's request limit is used up, the wizard says so instead of quietly
  leaving out the organisations.

## 0.2.19 (Beta) – 2026-12-04

**Security update – please update.** The image now builds on Debian 13 (trixie), and a library used for page display is
updated. Apart from one small fix in the new-repository wizard, nothing else changes for people using the wiki.

### Upgrade notes
- Replace the image and restart. No database change.
- The image is now based on `node:24-trixie-slim` (Debian 13, Node.js 24.23.0) instead of Debian 12 (bookworm). Data,
  folders, user and group (1000:1000) stay the same. If you build the image yourself, use the `Dockerfile` of this
  release.

### Security
- **System libraries in the image:** Debian 12 has many known vulnerabilities in its system libraries for which it no
  longer ships fixes. The image now builds on Debian 13 (trixie), which has fixes for most of them.
- **DOMPurify 3.5.1** (GHSA-qm7q-q8h9-jg8q, GHSA-hrxw-jjj6-2g2j): DOMPurify comes with the libraries for diagrams
  (Mermaid) and drawings and cleans their HTML in the browser; updated from 3.4.17.

### Fixed
- The wizard for a new Git repository offered no owner at all when the access token had no permission to list
  organisations (Gitea scope `read:organization`). It now offers the token's own account.

## 0.2.18 (Beta) – 2026-12-02

**Security update – please update.** Current fixes for a library of the server and for the system libraries in the
image. Nothing else changes.

### Upgrade notes
- Replace the image and restart. No database change.

### Security
- **Live updates could be used to exhaust the server's memory:** the WebSocket library `ws` answered automatic ping
  messages without limit (GHSA-37g9-w4hg-h9qr, high). Updated to 8.23.1 (with `@fastify/websocket` 11.3.8).
- **System libraries in the image:** the image is built on a fresh `node:24-bookworm-slim` (Node.js 24.23.0) with the
  current Debian security updates, among them zlib and PAM.
- `glob` 14.0.7 (GHSA-qxr8-q827-836c, medium): the server uses it only with its own fixed patterns, so the issue could
  not be triggered from outside. `cross-spawn` 7.1.2 (GHSA-ghv9-86vm-4v8m): only used while building and only affects
  Windows.

## 0.2.17 (Beta) – 2026-11-25

Colour schemes like Kaveyl Notes – five light and five dark – and a tree that follows the tabs.

### Upgrade notes
- A colour theme chosen up to 0.2.16 moves to the closest new scheme by itself (see below). No database change.

### Changed
- **Colour schemes like Kaveyl Notes.** Settings → Appearance now offers five light schemes – **Lavender** (standard),
  **Sand**, **Sage**, **Fjord**, **Heather** – and five dark ones – **Classic** (standard), **Dark sand**, **Moss**,
  **Graphite**, **Black** – as two rows of round swatches; each light scheme stands above its dark counterpart. The row
  that does not apply right now (with Light or Dark set) shows faded swatches and says so. The swatches work with the arrow keys.
  The mode buttons read “Like the device / Light / Dark”; the light/dark icon in the sidebar is now called “Change
  appearance”.
- A colour theme chosen up to 0.2.16 moves silently to the closest new scheme: Plum → Heather, OLED black → Black,
  Amethyst and Lilac slate → Lavender, Night indigo → Classic. The browser and app bar take the page colour of the
  scheme.
- Callout titles (tip, important, warning) are a little darker in light mode, so they reach 4.5:1 contrast in every
  scheme; the control borders of the dark Classic scheme are a little lighter (3:1 also on floating bars).
- A click on a tab shows its page in the sidebar tree: the folders above it open and the row scrolls into view (only
  as far as needed; the Recent and AI access views stay as they are).

### Fixed
- Opening a folder of the first level no longer makes the sidebar tree jump: the box around the open branch moved its
  folder row by a few pixels.
- “Custom emoji” in the icon picker only takes one emoji; text such as a word is refused with a hint. An icon value in a
  file that is not an emoji shows the plain folder or page symbol instead of running over the name.

## 0.2.16 (Beta) – 2026-11-24

Kaveyl Wiki now says **page** instead of **note** everywhere – the app, messages, e-mails, the manual, the API and
the MCP server. Kaveyl Notes is the notes app; Kaveyl Wiki is the wiki for docs and team knowledge.

### Upgrade notes
- **API and MCP have new names.** REST: `/api/v1/pages/…` instead of `/api/v1/notes/…`, the upload field is `page`
  instead of `note`. MCP: `read_page`, `write_page`, `create_page`, `move_page`, `copy_page`, `delete_page` instead of
  `read_note` … `delete_note`; `upload_file` takes `page`. **The old names keep working until 0.3**, but are no longer
  listed in `openapi.json`, `tools/list` or the documentation – please switch scripts and agents to the new names.
  AI clients that remember the tool list (e.g. a running Claude Code session) see the new names after reconnecting.
- Links into the manual that contain “notiz” changed with their headings (e.g. `#seiten-finden-und-lesen`).
- No database change.

### Changed
- “Note” becomes “page” in the interface (German “Notiz” → “Seite”): “New page”, page menu, page header, page
  links, folder page, page font size, messages, commit texts (“docs: page …”), e-mails and the manual. Callouts
  (`[!NOTE]`), release notes and the names other programs use in the import (Joplin, HedgeDoc, Trilium notes) stay.
- The command palette and the slash menu also find “New page” and “Link page” when you type “note”.

## 0.2.15 (Beta) – 2026-11-24

A new look: the sidebar and the note as two rounded cards, colour themes for light and
dark, a floating editor toolbar. Plus removing a tag from all notes, deleting orphaned attachments from the check,
“Insert into note” and Stop in Ask AI, moving blocks with Alt+↑/↓, and many fixes.

### Added
- AI proposals: the card warns when applying would make private content readable for AI that is not allowed for
  private notes – a proposal from a chat that read private notes, written to a place released for all AI, or a note or
  folder released for private AI only moved there. Applying still works.
- **Tags:** “Manage tags” (and the tag's right-click menu) can remove a tag from every note you may edit, after a
  question with the count; the notes stay.
- **Check:** orphaned attachments (no note links to them) can be deleted from the check report, one by one or all of a
  source; a file linked again meanwhile stays.
- **Ask AI:** a Stop button while the AI works – the server stops asking the provider and saves nothing; “Copy” shows
  “Copied” on the button.
- Notes: a message names the file name when a new or renamed note had to be saved under another name (characters
  like `/` or `:`, a name that exists already).
- **Ask AI:** “Insert into note” under an answer puts it into the open note, below the paragraph with the cursor, with
  the cited sources as links that work from there.
- **Editor:** Alt+↑ / Alt+↓ moves the paragraph, heading, block or list item with the cursor one place up or down.

### Changed
- **New look:** the note lies as a rounded sheet on a quiet background; the sidebar has
  a “New note” button, favourites as chips, a switch Tree | Recent | AI access and the sync state, settings and colour
  scheme in its foot; a calmer tree with guide lines and the open branch in a box. Menus start with a bar of the most
  used actions and group the rest; the note's “…” menu likewise. Dialogs, search (with filters All / Title / Full text),
  settings, versions, tags and the AI chat follow the same look. The typeface Inter is now shipped with the app.
- **Colour themes:** Settings → Appearance offers one theme for light (lavender indigo, amethyst, plum, lilac slate) and
  one for dark (classic, night indigo, OLED black), per browser.
- **Editor toolbar:** floats at the bottom of the note by default (the formatting row above it can be folded with “Aa”);
  Settings → Appearance can put it on top. Phones keep the bar on top.
- **Closer to the design:** tags in the accent colour with “Edited today, 20:38” next to them; the path to the open
  note in the accent colour in the tree; the Markdown view has a dock of its own (front matter, line wrap, undo/redo)
  and airier lines; the command palette groups notes and commands, shows the folder path and keys in its foot;
  “Manage tags” picks a tag with a click and offers show notes, colour, rename and merge below; the versions dialog
  has its list on the left with the title on top; menu tiles wrap instead of cutting words; folder menus say “Open
  (tab / right / left)”, “Copy / cut / path” and “Delete folder”.
- The installed app is called “Kaveyl Wiki” (was “Kaveyl”). Its status and navigation bars take the page colour of
  the light or dark theme instead of purple. An icon added earlier may keep the old name until it is added again.
- **Sidebar as one card:** the sidebar is one rounded card over the full height like the note beside it; only the
  tree scrolls inside it. 24 px corners, an even 12 px gap with the resize handle in the middle, scroll bars that are
  easier to see and stay inside the cards, a fine edge around both cards in dark mode.

### Fixed
- **Security:** the image runs on Node.js 24.22.3 (fixes CVE-2026-123828, CVE-2026-123863 … CVE-2026-123877 in Node.js
  24.22.2).
- Manage tags: the colour menu below the tag list opened behind the dialog.
- Editing a nested list wrote a blank line between an item and its sub-list – the file changed where nobody had
  changed anything, and other Markdown programs showed the list spaced out.
- Ask AI: a double click on “Ask” (or Ctrl+Enter twice) sent the question twice.
- Mermaid: a diagram with a syntax error left Mermaid's error picture at the bottom of the page; diagrams now follow a
  switch between light and dark at once (lines and labels were dark on dark).
- Editor toolbar on top: wraps into a second row instead of cutting off the last buttons (e.g. at 120 % font size).
- AI actions (rephrase, summarise …) keep links, inline code and formulas instead of turning a link into code or a
  formula into `\(…\)`.
- The AI button is grey with the reason for notes the AI may not read; for read-only access it offers summarise only.
- “Sync all” reports when it is done or what failed (in the sync overview and the command palette).
- A note marked read-only shows a clearly coloured “Read only” in its header.
- Instant search (Ctrl+P) finds notes by their tags too, with or without `#`.
- Attachment names: trimming dots and dashes at the ends no longer slows down on long runs of them (CodeQL).
- Favourites: a second tab or device still open with older lists no longer removes favourites added meanwhile when
  it opens a note – each one only writes its own change.
- Folders with versions: under load a save in the app could become a version “changed outside Kaveyl Wiki”; it now
  always carries the name of the person who saved.

## 0.2.14 (Beta) – 2026-11-16

Private AI: a cloud provider you trust can be allowed for private notes. Plus effort for Claude, the date by slash
command, and fixes for tabs, tables and lists.

### Upgrade notes
- **From 0.2.3 or newer:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.
- **Release rules “only for AI in your own network”** keep their meaning: they are now called “Allowed – private AI
  only”, and every provider in your own network is ticked as private. A cloud provider sees them only after you tick
  “Allow for private notes” on it.

### Added
- **Private AI:** each AI provider has the tick **Allow for private notes** (on by itself for an AI in your own network).
  Notes, folders and sources allowed for “private AI only” always go to a private AI – summarise, continue and ask –,
  whichever provider is the default; with several, admins choose **Default private** and every user can pick **My AI
  for private notes**. A provider chosen explicitly without the tick is refused, nothing is sent.
- **Asking over mixed areas:** the default provider answers without the private notes and says how many matching ones
  it left out, with a button **“Ask with …”** that asks the private AI in the same chat. A chat that holds private
  content then stays with private AI.
- **Effort for Anthropic:** Claude models get **Effort** (model default, low, medium, high, very high) instead of
  temperature; only the levels the model supports are offered.
- **Date and time:** the slash commands `/date`, `/time` and “Date and time” insert the current date and time as text,
  in the format of the account's language.
- **All tabs:** with many tabs open, a button **“All tabs (n)”** lists every tab to switch to or close.

### Changed
- **Many tabs** get narrower first and then scroll sideways (also with the mouse wheel) – without a scroll bar covering
  the tab names.

### Fixed
- **Anthropic** answered with an error (400, “temperature is deprecated”) on current models; Kaveyl Wiki no longer sends
  a temperature there.
- **Tables** no longer run under the table of contents: long cell text wraps.
- The folder row in the sidebar is marked when the folder's page is open in the active tab.
- **Lists:** an empty item in a checklist no longer turns the whole checklist into a raw block when saved, and two
  lists directly after each other stay two lists (the second gets another marker).
- A follow-up question in the same chat shows its answer at once (it appeared only after a while).
- “Test connection” for Anthropic lists the models even when the effort levels of the entered model cannot be read; a
  level the model does not know is not kept.
- **Linux:** a middle click on a row in the sidebar or on a tab (open in a new tab) no longer pastes the last marked
  text into the open note.

### Security
- **Chats from before 0.2.14** in which an AI in your own network answered stay with private AI: a follow-up no longer
  sends their history to a cloud provider.
- An AI that may see nothing in a source no longer learns the source's or folder's name from the question's context, a
  source someone cannot see is refused as the context of a question, and someone who may not read a place no longer
  learns its release rule from an error message.
- Swapping list markers took quadratic time for very long lists (only in the editor; the server's limits stayed).

## 0.2.13 (Beta) – 2026-11-01

A maintenance release: current system packages and dependencies. It contains everything from 0.2.12.

### Upgrade notes
- **From 0.2.3 or newer:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Security
- **System package:** the image is built with the fixed `libsasl2` from Debian (CVE-2026-107161, high), which comes
  with Git and the SMB client.
- **Dependencies:** `glob` 14.0.3, which brings a fixed `minimatch`, replaces the glob 13 that `@fastify/static`
  asks for (GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249, both moderate). Kaveyl Wiki only lists its own web files with them, with a
  fixed pattern, so neither could be triggered from outside.

## 0.2.12 (Beta) – 2026-10-30

Small comforts from daily use and one fix in the sidebar.

### Upgrade notes
- **From 0.2.3 or newer:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Added
- **Table of contents in the Markdown view:** the list of headings on the right now also appears while editing the
  source; a click jumps to the heading's line. Headings inside code blocks and the frontmatter are not listed.
- **Icon when creating:** the “New note” and “New folder” windows have an icon field next to the title (optional, the
  same choice as “Change icon”).
- **The `id:` line explained:** in the Markdown view the note's `id:` line is dimmed and says what it is for – Kaveyl
  Wiki recognises the note by it when it is renamed or moved outside the app.

### Changed
- **Very large notes** (over 100,000 characters) appear as plain text in the Markdown view – without highlighting and
  table of contents, so the view stays responsive.

### Fixed
- The number of new changes next to a folder no longer jumps aside when the mouse brings up the row's buttons.
- Icon values are stored on one line, without control characters; a tag or icon containing the Unicode line or
  paragraph separator no longer ends a note's frontmatter early.

## 0.2.11 (Beta) – 2026-10-30

A hardened image and a bill of materials (SBOM) with every release.

### Upgrade notes
- **From 0.2.3 or newer:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Security
- **Fewer known vulnerabilities:** npm, npx, corepack and yarn are removed from the container's file system. Kaveyl Wiki
  never runs them, and the modules they bundle carried known vulnerabilities (6 high, 10 medium).
- **Base image** updated to the current `node:24-bookworm-slim` (Node.js 24.22.2).

### Added
- **Bill of materials:** every release carries `sbom.cdx.json` (CycloneDX) listing everything in the image, including
  the system packages.

## 0.2.10 (Beta) – 2026-10-30

Smaller hardening from the same code scan as 0.2.9 – nothing urgent, but worth taking along.

### Upgrade notes
- **From 0.2.3 or newer:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Changed
- **Stored interface state** (tabs, settings, personal lists): only the keys the app uses, each at most 1 MB.
- **Admin settings** that take addresses (AI provider, mail sender, public address, event webhooks, Cloudflare team)
  check long input in one pass; a mail sender address has at most 254 characters.

### Fixed
- **Import:** a backslash at the end of a link text or picture caption no longer breaks the link; `&amp;quot;` in a
  picture's address or caption stays as written.

## 0.2.9 (Beta) – 2026-10-30

**Security update – please update.** GitHub code scanning (CodeQL), switched on with the publication, found ways to
keep the server busy for a long time with specially crafted input. All of them are fixed in this release.

### Upgrade notes
- **From 0.2.3 to 0.2.8:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Security
- **Crafted input could stall the server:** a custom icon, the text of a note (also when it arrives by `git push` into
  a mounted source) or a display name (also through an invitation link) could make Kaveyl Wiki spend seconds to hours
  on a single check, during which it answered nobody. These checks now take one pass over the input.

### Changed
- **Display names** are limited to 100 characters.
- **Note titles from a heading** follow CommonMark more closely: `# C#` gives the title “C#” (before: “C”), and an
  empty heading no longer counts as title.

## 0.2.8 (Beta) – 2026-10-29

The first release published on GitHub: source code under the AGPL-3.0 and the image `ghcr.io/kaveyl/wiki`. To install,
take `docker-compose.yml` and follow `INSTALLATION.md` (both attached below). Everything Kaveyl Wiki can do is listed at
https://kaveyl.app/features/; the changes of earlier versions follow further down in `CHANGES.md`.

### Upgrade notes
- **From 0.2.3 to 0.2.7:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### Fixed
- **Sidebar width on touch screens:** the divider between sidebar and note now follows a finger as well (for example on
  an unfolded phone or a tablet in landscape) and has a wider grip; with the keyboard it moves with the arrow keys.

## 0.2.7 (Beta) – 2026-10-29

### Upgrade notes
- **From 0.2.3 to 0.2.6:** replace the image and restart. No database change.
- Keep `restart: unless-stopped` in `docker-compose.yml` (as in the template): restoring a database in the first-run
  setup ends Kaveyl Wiki once so that Docker starts it again.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.

### What's new
- **New server from a backup:** the first-run setup has **New server? Restore from a backup** – upload the database
  backup (the ZIP from the folder `kaveyl-wiki-datenbank` on a backup target, with its backup password, or a
  `kaveyl-wiki.db`), Kaveyl Wiki checks it and restarts with all accounts, permissions, sources and backup targets.
- **Backup targets find their backups again:** a new target is searched for the backups already lying there, and
  **Search** does it later – after a target was removed and added again, or on a new server. Backups of a folder without
  a source of that name come back with **Save as**.
- **Restore** at every backup brings the whole source back; a local folder with versions also gets its history back.
- A target used by a schedule can be removed together with the schedule (the confirmation names it).
- A backup that the target's current backup password does not open asks for the password it was made with.

### Changed
- **Very large notes:** the server parses Markdown in a separate process with a time and memory limit, and notes over
  256 KB not at all. Such a note (or one nested too deeply) opens in the Markdown view, and its links do not count for
  “Linked from” and the link check. The import converts in a separate process too.
- “All tokens” (AI & APIs) opens in the normal size again; only the permissions grid widens the settings window.

### Fixed
- A crafted note (deeply nested lists or quotes, many brackets in one paragraph) could keep the server busy for
  minutes or end it.
- Deleting a backup that had already been removed from the SMB share by hand failed.
- Import: a Trilium export in HTML format brings formulas and footnotes; a Wiki.js Git storage gives the same folders as
  the disk dump; Wiki.js tag links become text; names from Mac ZIPs are written in the usual Unicode form and Markdown
  links find targets written differently or in other upper/lower case; Outline keeps `[TOC]`/`{%…%}` as written.

## 0.2.6 (Beta) – 2026-10-28

### Upgrade notes
- **From 0.2.3, 0.2.4 or 0.2.5:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.
- A reverse proxy in front of Kaveyl Wiki must let uploads of up to 500 MB through for the import (see 0.2.5).

### What's new
- **Import ▸ From another program …** knows four more programs:
  - **Obsidian** (the vault folder): `[[links]]` also relative and with `?`/`#`/`%` in names, embeds, callouts of all
    types, comments, highlights, inline tags; `.obsidian` and the trash stay out.
  - **Trilium** (Export → Markdown): the tree with Trilium's titles, pictures, attachments, embedded notes, footnotes,
    code and Mermaid notes, labels as properties; protected notes are named in the report.
  - **Wiki.js** 2.x (“Dump all content to disk” or the Git storage): titles, languages, files, tags, callouts, links by
    Wiki.js's rules; visual-editor and HTML pages become Markdown.
  - **Outline** (Markdown or OKF export): collections, nested documents, icons, dates, files once, notices, toggles.
- A note of an import that has child notes becomes the page of its folder.
- A Trilium export in HTML format is taken too, with a note that the Markdown export keeps formulas and footnotes.

### Fixed
- Import: crafted or very large exports no longer keep the import busy for minutes (several patterns were quadratic);
  one import makes at most 20,000 notes and files.
- Import from Wiki.js leaves the hidden `.git` folder of a Git storage out (it may hold the remote's password).
- Import: links whose address would run code are found in every way of writing them (entities, escapes, titles,
  definitions in quotes) and lose the address.
- Import: two folders of the same title (Trilium, Wiki.js) stay apart; Wiki.js links that led nowhere in Wiki.js no
  longer land on a page of another language; Obsidian links in tables (`[[Name\|Text]]`) and files with Windows line
  ends are converted; a docs folder with GitHub alerts (`> [!NOTE]`) is no longer taken for an Obsidian vault; pictures
  in list items, hard line breaks, picture descriptions with numbers and titles like “Plan v1.2” stay as they were.

## 0.2.5 (Beta) – 2026-10-28

### Upgrade notes
- **From 0.2.4:** replace the image and restart. No database change.
- **From 0.2.2 or older:** the database is updated on start (v24, see 0.2.3) – take a database backup first.
- A reverse proxy in front of Kaveyl Wiki must let uploads of up to 500 MB through for the new import (otherwise “Too
  large for the server”).

### What's new
- **Import ▸ From another program …** (right-click a folder or source): upload another program's export as a ZIP (up to
  500 MB), check the preview (format, counts, notes on links that cannot be matched), then everything goes into a new
  folder with an “Import report” note – one version in sources with versions. Formats:
  - **HedgeDoc** 1.x (“Export user data”); the pictures, which the export lacks, can be fetched from the old server.
  - **Joplin** (“Markdown + Front Matter”): notebooks, pictures, attachments, tags, to-do state; web-clipper HTML notes
    become Markdown.
  - **Logseq** 0.10.x (the graph folder): pages, journals, namespaces, properties, tasks; block references become links.
  - **SilverBullet** (the space folder): pages, pictures, `[[links]]`; Lua and queries stay as text.
  - A zipped **Markdown folder**: structure, pictures and `[[wiki links]]` are kept.
- The conversion runs apart from the server, with limits on time and memory: a huge or broken export cannot slow
  down or stop Kaveyl Wiki for others.

### Fixed
- Links to notes or files whose name contains `#`, `?` or `%` (“Meeting #3”) are written correctly when notes are
  moved or renamed.
- Note names from titles with several special characters in a row no longer get “ - - ” (“Weight - Backpack”).

## 0.2.4 (Beta) – 2026-10-28

### Upgrade notes
- **From 0.2.3:** replace the image and restart. No database change.
- **From 0.2.2:** the database is updated on start (v24, see 0.2.3) – take a database backup first.
- **Ctrl+click in the tree now marks** a note or folder (as in a file explorer). To open in a new tab, use the middle
  mouse button or right-click → “Open in new tab”. Under Favorites and Recent, Ctrl+click still opens a new tab.

### What's new
- **Mark several notes and folders** in the tree: Ctrl/Cmd+click, Shift+click for a range, on touch “Select” with
  boxes. A bar above the tree and the right-click menu offer: send by e-mail, give access by e-mail, move, export as one
  ZIP (Markdown or HTML), delete into the trash.
- **Share ▸ Send by e-mail …:** a note (or several) as a `.md` attachment – a ZIP when it has pictures or files – to
  any address, for people without an account. No links; replies go to the sender. Anyone who may read the note may
  send it (not guests, never encrypted notes); at most 30 addresses per hour and person, 200 per instance. Greyed out without e-mail
  sending. The log records who sent what to whom.
- **Share ▸ Give access by e-mail …** is the former “Share by e-mail …”; it also takes several marked items at once.
- **Import ▸ Markdown files …** on a folder or source: `.md` files from the computer become notes there, never over an
  existing one (“Name 2”).
- **All tokens** moved next to the API tokens: Settings → AI & APIs → **All tokens** (was Users & permissions →
  Tokens).
- **Copy account id** (fingerprint) per account under Users – for an agent's list of who may release actions.

## 0.2.3 (Beta) – 2026-10-28

### Upgrade notes
- **From 0.2.2:** replace the image (`0.2.3`) and restart. The database is updated on start (v24: who made a token);
  going back to 0.2.2 needs the database backup taken before the update (Settings → Backup → Database → “Back up now”).

### What's new
- **Tokens for others (admins):** Settings → Users & permissions → **Tokens** lists every API token of every person –
  renew or delete them there – and makes a token for someone, e.g. the account of an AI agent, without signing in as
  them. The token can do at most what the person may. The person sees “made by” and the admin's name in their own list;
  the log records who made, renewed or deleted which token for whom.
- **Renew a token:** a new value with the same name, permissions and validity; the old value stops working at once.
  “Revoke” is now called **Delete** – that is what it does.
- **Initial password without forced change:** when creating an account or setting a new password, untick “Must be
  changed at the first sign-in” – for accounts of agents, or when the person may keep the password.
- **Download button** in the note's header, next to the width: the note as `.md` – as a ZIP with its pictures or files
  when it uses any. Export ▸ “Markdown” of a single note works the same way (before: always a ZIP).
- **Wider settings for “Permissions” and “Tokens”:** the window grows almost to the full width, so many sources fit
  side by side.

### Fixed
- The commit text counts only Markdown files as notes: a note with a picture saved through MCP says “1 Notiz und 1
  Datei bearbeitet” instead of “2 Notizen bearbeitet”.

## 0.2.2 (Beta) – 2026-10-27

### Upgrade notes
- **From 0.2.1:** replace the image (`0.2.2`) and restart – the database stays as it is, no new steps.

### Fixed
- **Trash of sources with versions** (repositories and local folders with versions): a note deleted in the app is in
  the trash at once. Before, the trash stayed empty until the next commit (after the pause, 2 minutes by default) – and
  a note created and deleted again within that pause never reached the history and could not be brought back. Now its
  latest state is committed before it goes, and the deletion right after.
- **Deleting a folder** no longer counts the folder's own page as a note in it: a new, empty folder asks
  “… really delete?” instead of “… and 1 note in it”.

## 0.2.1 (Beta) – 2026-10-26

### Upgrade notes
- **From 0.2.0:** replace the image (`0.2.1`) and restart – the database stays as it is, no new steps. Local folders added
  before keep working as before (files only); “Edit source …” → “Turn on versions …” gives them versions.
- If a local folder of yours is your own Git repository with a filter, diff or merge driver or an `include` entry in its
  `.git/config` (e.g. after `git lfs install --local`), Kaveyl Wiki no longer runs Git there and says why in the source's log.

### What's new
- **Local folders with versions:** when you add a local folder, “Keep versions” (on by default) gives it a Git of its
  own – versions, the trash from the history and who changed what, like a repository but without syncing. Changes by
  other programs on the folder (e.g. through a NAS share) become versions too. Folders added before: “Edit source …” →
  “Turn on versions …”. Backups carry the history along; a folder unpacked from a backup gets it back. A change by
  another program that comes in while someone saves in the app becomes a version of its own (by “Kaveyl Wiki”), not
  one under that person's name; an executable bit set by a share is no change. A folder Kaveyl Wiki may not write
  into is refused with a clear message instead of an internal error.
- **New folder …** in the wizard's folder browser: one folder per wiki without a terminal. An empty folder can now be
  added (before, “Next” stayed grey).
- **Folder owner:** the template has a commented line `user: "1000:100"` – for folders that belong to another user (e.g.
  on a NAS); see `INSTALLATION.md`. Git now also works in folders of another owner and never runs hooks from a folder.
- The hint for webhooks to an address on your own network names Gitea 28's new place for the setting:
  `ALLOWED_HOST_LIST` under `[security]` (before Gitea 28: `[webhook]`); the manual also explains `EGRESS_MODE = lax`.
- **Security:** Git never starts a program from a folder's own settings – hooks and file-system monitors are switched
  off, signing is off, and a repository whose `.git/config` holds a filter, diff/merge driver, `include` or `core.worktree`
  is refused. Plain text that another program puts into an encrypted folder does not go into the versions.
- REST API: `GET /api/v1/status` – `git.upstream` is `null` for a local folder with a Git of its own (documented now).

## 0.2.0 (Beta) – 2026-10-26

**First beta.** The feature set is complete; bugs are still possible – back up your data regularly and report what you
find. The version shows as “0.2.0 Beta” under Settings → Help. The first version without “Beta” will be 1.0.0.

### Upgrade notes
- **From 0.1.3:** back up `kaveyl-wiki/config`, then update as described in `INSTALLATION.md`. The database is updated
  automatically on the first start (three new steps for following and notifications); there is no way back to 0.1.3
  without that backup.
- **From a version before 0.1.3:** set up afresh as described for 0.1.3 below – your notes stay in Git or in their folders.
- **Template `docker-compose.yml`:** port 8093 is now reachable in your network by default (`"8093:8000"`);
  `"127.0.0.1:8093:8000"` is the option for a reverse proxy on the same Docker host. The `TRUST_PROXY` example has
  sample addresses to replace with your own. An existing `docker-compose.yml` keeps working unchanged.

### Working together
- Changes reach everyone at once: when someone saves – in the browser, through the REST API, MCP or a Git push – every
  open editor shows it immediately, and your cursor, focus and scroll position stay where they were.
- Starting to type in a note someone else is editing asks once first (“Maria Chen is editing this note right now …”);
  nothing is locked.
- The conflict notice has “Merge”: changes in different places of the same note are brought together with one click;
  for the same place you choose a version as before.
- Several people editing in the same commit pause now each get their own commit; files edited together name the others
  as co-authors, and the version history shows them.
- Renaming, moving or deleting a note someone has open: their tab follows a move (what they type lands at the new place),
  a deletion is shown at once with “Save as a new note …”.
- Moving a folder into another source takes its images along instead of leaving an `assets/` folder behind.
- MCP: new tool `copy_note`; `read_note` (and `GET /api/v1/notes/…`) tell in `editingNow` who is typing in the note.

### Diagrams
- Mermaid diagrams use Kaveyl Wiki's colours in light and dark mode: timelines, mind maps, pie charts and Git graphs
  get clear, friendly colours, and the first line of a chart is no longer almost invisible.

### Agents and following
- Follow a note, folder or source (right-click → Follow …): a dot in the sidebar and “New for you” until you open it,
  and/or bundled e-mail and Pushover (your own Pushover user key under Settings → Account → Follow).
- Events for agents: `GET /api/v1/changes` and MCP `list_changes` tell what changed and who did it (long polling);
  admins can add event webhooks that send signed batches of changes right away, with the rights of one person.
- Fixed: a file the app had just written and that was renamed or deleted outside right after stayed in the tree.
- New: `examples/incident-agent` – an example agent that turns server warnings into incident notes and runs a fixed
  action only when someone allowed to release it ticks the box (dry run by default, no dependencies).
- Manual: new chapter “Working as a team” (a walk-through of two people on one note, who changed what, following,
  agents in the team with set-up steps), and a Python example for waiting for changes in the API reference.

### Notifications
- Settings → Account → Follow → **How often?**: bundled (after 2 minutes), at most hourly, or once a day at a time you
  choose. Admins set how many messages a person gets per day at most (default 100). Limits now delay messages instead of
  dropping them – the next message brings everything; waiting messages survive a restart or update.
- Following moves along when a followed note or folder is moved or renamed, and so does the path filter of event
  webhooks; removing a source clears its follows and switches its event webhooks off.
- Many changes at once (e.g. a large Git sync) no longer hold up the server while people follow notes.
- A note saved many times waits as one message (its newest state) instead of one per save.

### Push webhooks (instant sync)
- Own address for webhooks under Settings → Sources → Webhooks (FQDN or IP, `http` or `https`); empty = the public address.
- Connections → **Set up webhook** asks only when there is something to do and says exactly what happens; at Gitea you
  choose between one webhook per added repository or one for your whole account. New webhooks are called “Kaveyl Wiki”.
- The row below a connection shows only the webhooks that really exist at the provider, each with its own remove
  button; webhooks of another Kaveyl Wiki instance (e.g. a test server on the same Gitea) are shown but never changed.
- The help has two pictures that show what is synced when, in every direction.

### Sources and attachments
- Blocked file endings for attachments are a list the admin can edit (Settings → Attachments).
- Adding an empty repository (no commit yet) says so and offers “Check again” instead of a greyed-out “Next”.
- “Remove” in Edit source is red, the question is short, and for repositories it names the cleanup rule for the local copy.
- “Copy path” puts the source name in front.

### Editor and help
- Headings 1–3 in the selection menu.
- Typing or pasting a file name like `Notes.md` no longer turns it into a web link; the slash menu finds commands by
  any word (e.g. “/heading 2”); spaces at the edge of bold or italic text no longer end up as `&#x20;` in the file.
- The help search keeps the search term and the hits; the example agent can be downloaded from the help.

### Fixes
- After a restart, notes were no longer all reported as “changed from outside” (dots, e-mails, webhooks).
- Co-authors are named per file, not per commit; copies no longer show the versions of the original.
- Invitations and e-mails to accounts with language “Automatic” use the language last shown to that person.

### Security
- Live updates no longer tell users about changes in sources or folders they cannot read (empty tree events).
- The default list of blocked file endings for attachments also has `.js`, `.jse`, `.msix`, `.appx`, `.iso`, `.img`,
  `.chm`, `.url`, `.sh` and `.command`. If an admin has saved the list before, it stays as it is – Settings →
  Attachments → “Default list” takes the new one.
- E-mails and Pushover messages about a move name the old place only if you may read it; the same for `/api/v1/changes`
  and event webhooks.
- “Test Pushover” is limited to 3 per hour per account.
- Display names can no longer contain line breaks or control characters (they could add made-up co-authors to commits),
  nor invisible characters such as right-to-left overrides that make a name look like another one.
- Deleting an account also deletes its Pushover key, the secrets of its event webhooks and the invitations it sent
  that nobody has accepted yet.
- An incoming push webhook with a malformed signature is rejected and logged like any other wrong signature.

## 0.1.3 – 2026-10-22

First public release.

### What Kaveyl Wiki is
- A self-hosted wiki whose only storage is Git: notes are plain Markdown files in any number of repositories (Gitea,
  GitHub, GitLab, any Git URL) or folders, synchronised in both directions with your editor, `git` or other tools.
  Nothing is overwritten silently; conflicts are shown and resolved in the app.
- Editor that shows formatting directly, or the Markdown source; tables, formulas, diagrams, drawings, callouts,
  templates, tags, links with automatic repair, backlinks, instant search and a command palette.
- Versions and trash for every note, repository trash, nightly consistency check, backups to a folder or an SMB share
  (optionally encrypted), restore by comparing.
- Accounts with invitations, groups, guests, permissions per source, folder and note (shown as a grid), sharing of
  notes, folders and sources by e-mail, encrypted notes and folders.
- Sign-in with a password, or through Cloudflare Access or Authentik in front of Kaveyl Wiki.
- AI assistant (Ollama, Ollama Cloud, OpenAI-compatible providers) that only suggests – you decide; REST API and MCP
  for scripts and AI tools with the same permissions as the person behind the token.
- Notifications to admins by e-mail and/or Pushover; a hint at the top right when a new version is out.
- Interface and in-app manual in English and German.
- Runs in any browser and can be installed as an app on phones, tablets and computers – no download needed.
- Free software under the GNU Affero General Public License v3.0; the licences of all third-party components are in
  `THIRD-PARTY-NOTICES.txt` (in the package, in the image and served by every installation).

### Upgrade notes
- None – this is the first public release. Set it up fresh as described in `INSTALLATION.md`.
