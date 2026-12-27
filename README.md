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

### Formatting reference

#### Front matter

| Field | Required | Meaning |
| --- | --- | --- |
| `title` | yes | Shown on the sheet and the letter page |
| `date` | yes | Sorts the stack (newest on top) and is displayed |
| `summary` | no | Teaser shown on the stack sheet; auto-generated from the first ~70 words if omitted |
| `draft` | no | `true` keeps the post out of the build unless `hugo server -D` |

#### Markdown

CommonMark plus GitHub-flavored extras — everything below is verified to
render:

| Feature | Syntax |
| --- | --- |
| Headings | `# H1` … `###### H6` |
| Bold / italic | `**bold**` / `*italic*` |
| Strikethrough | `~~text~~` |
| Inline code | `` `code` `` |
| Links | `[text](https://example.com)` |
| Images | `![alt](/img.jpg)` |
| Lists | `- item` / `1. item` |
| Task lists | `- [ ] open` / `- [x] done` |
| Tables | `\| a \| b \|` with a `\|---\|---\|` header row |
| Blockquotes | `> quoted text` |
| Footnotes | `a claim[^1]` plus `[^1]: the note` at the bottom |
| Definition lists | a term line, then `: the definition` on the next line |
| Raw HTML | `<details>…</details>` etc. — allowed (`unsafe = true`) |

#### Emoji

Write `:name:` and it becomes an emoji at build time (works in the body and
in summaries). Unknown codes are left as-is. Available names:

> ❤️ heart · 😄 smile · 😂 laugh · 😉 wink · 👍 thumbsup · 👎 thumbsdown ·
> 👏 clap · 👋 wave · 🙏 pray · 🔥 fire · ⭐ star · ✨ sparkles · 🚀 rocket ·
> 👀 eyes · 🤔 thinking · ✅ check · ❌ cross · ⚠️ warning · 💡 bulb · 📝 memo ·
> 📖 book · ☕ coffee · 🍕 pizza · 🐱 cat · 🐶 dog · 🌳 tree · 🌸 flower ·
> ☀️ sun · 🌙 moon · 🌈 rainbow · 🌊 ocean · ⛰️ mountain · 🏠 house · 🚗 car ·
> ✈️ plane · 🚲 bike · 🏁 flag · 🏆 trophy · 🎯 target · 🎁 gift · 🎉 party ·
> 💰 money · 📊 chart · 📅 calendar · ⏰ clock · 🔒 lock · 🔑 key · 🐛 bug ·
> 🔧 wrench · 🔨 hammer · 📦 package · 💻 computer · 📱 phone · ✉️ email ·
> 🧠 brain · 💪 muscle · ⛵ sailboat

Add your own under `[params.emoji]` in `hugo.toml`.

#### Code blocks

Fenced blocks with a language are syntax-highlighted (monokai palette):

````markdown
```python
def hello(name):
    return f"hi, {name}"
```
````

Regenerate the palette with
`hugo gen chromastyles --style=<name> > static/css/chroma.css`.

#### Shortcodes

Hugo's built-in shortcodes work too, e.g. images with captions:

```markdown
{{< figure src="/img.jpg" caption="A caption" >}}
```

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