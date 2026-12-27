# Letters

A static blog built with [Hugo](https://gohugo.io/). Posts are written as
single markdown files; GitHub Actions builds the site and rsyncs it to the
webspace on every push to `main`.

The front page is a stack of paper sheets — the newest letter on top, older
ones underneath. Click a buried letter to pull it to the top, click the top
letter (or its title) to read it.

## Writing a post

Create a new file in `content/posts/`:

```markdown
---
title: "My new letter"
date: 2027-01-15T10:00:00+01:00
summary: "Optional one-paragraph teaser shown on the stack."
---

The letter itself...
```

Commit and push to `main` — CI takes care of the rest.

## Local development

```sh
hugo server -D
```

Then open http://localhost:1313.

## Deployment

The workflow in `.github/workflows/deploy.yml` builds with Hugo and rsyncs
`public/` to the webspace. Configure these repository secrets:

| Secret             | Meaning                                  |
| ------------------ | ---------------------------------------- |
| `WEBSPACE_HOST`    | Hostname of the webspace                 |
| `WEBSPACE_USER`    | SSH user                                 |
| `WEBSPACE_PATH`    | Absolute target directory (e.g. `/var/www/blog`) |
| `WEBSPACE_SSH_KEY` | Private key authorized on the webspace   |

Also set `baseURL` in `hugo.toml` to the real domain before deploying.