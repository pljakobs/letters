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

### Formatting

Posts are CommonMark plus tables, strikethrough, task lists, footnotes,
definition lists, and raw HTML. Two extras:

- **Emoji**: write `:heart:`, `:coffee:`, `:rocket:` … — codes are converted
  at build time. The available names are listed under `[params.emoji]` in
  `hugo.toml`; add your own there. Unknown codes are left as-is.
- **Code blocks**: fenced blocks with a language (`` ```python ``) are
  syntax-highlighted with the monokai palette (`static/css/chroma.css`).
  Regenerate with `hugo gen chromastyles --style=<name> > static/css/chroma.css`.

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

## Server deployment (Lightinator)

A Caddy quadlet is the front door on ports 80/443 and routes by hostname:

| Hostname | Served by |
| --- | --- |
| `letters.mobileme.de` | static blog from `/home/pjakobs/www/letters` (the CI rsync target) |
| `lightinator.de`, `www.lightinator.de` | reverse proxy to the existing `nginx` container |

Caddy terminates TLS automatically (Let's Encrypt); the nginx container no
longer binds host ports and is reached by container name on the
`monitoring-stack` network. Config files live in [deploy/](deploy/).

CI secrets for this server:

| Secret | Value |
| --- | --- |
| `WEBSPACE_HOST` | `lightinator.de` |
| `WEBSPACE_USER` | `pjakobs` |
| `WEBSPACE_PATH` | `/home/pjakobs/www/letters/` |
| `WEBSPACE_SSH_KEY` | key authorized for pjakobs@lightinator.de |

### One-time server setup

```sh
# 1. DNS: A record letters.mobileme.de -> 217.154.144.37 (required!)

# 2. directories
mkdir -p /home/pjakobs/www/letters /home/pjakobs/caddy

# 3. install Caddyfile + quadlet
cp deploy/Caddyfile /home/pjakobs/caddy/Caddyfile
sudo cp deploy/caddy.container /etc/containers/systemd/caddy.container

# 4. free ports 80/443: remove the two PublishPort= lines from
#    /etc/containers/systemd/nginx.container

# 5. switch over (brief nginx restart)
sudo systemctl daemon-reload
sudo systemctl restart nginx
sudo systemctl start caddy

# 6. once Caddy has issued certificates for both hostnames, retire the
#    certbot webroot renewal for lightinator.de so the two don't fight:
#    sudo rm /etc/letsencrypt/renewal/lightinator.de.conf
```