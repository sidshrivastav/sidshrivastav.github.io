# Siddhant Shrivastav

## Run locally

Use the Node.js version required by package.json, then run:

```sh
npm ci
npx astro dev
```

Run `npm run build` to generate the static site in `dist/`. The Pages workflow deploys pushes to `main`. For the first deployment, select GitHub Actions as the repository's Pages source.

## Add a post

Create a Markdown file such as `src/content/posts/a-git-note.md`. Its filename gives it the URL `/blog/a-git-note/`.

```yaml
---
title: A Git note
date: 2026-12-09
tags: [TILs, Programming]
excerpt: A quick note about keeping commits easy to review.
---
```

Write the post below the front matter. Tags are the only grouping, and each tag is a label without commas. Keep any older post files in their original folders to preserve their published URLs.

## Add a Lab project

Add an object to `src/data/lab.json` with `name`, `slug`, `tagline`, `description`, `repo`, `tech` (an array of labels), `status`, `accent`, `command`, and `highlights` (an array of strings). Use a unique slug, a GitHub repository URL, a status of `Live`, `Done`, or `WIP`, and an accent of `foam`, `gold`, or `iris`.
