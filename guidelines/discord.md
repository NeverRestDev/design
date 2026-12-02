---
title: Discord
summary: Role colors, Cosmo's identity, embeds and banners on the NeverRest Discord. Read before creating roles, bot messages, embeds or server art.
audience: [everyone]
status: v0
order: 8
---

Discord is NeverRest's home. Invite: https://discord.gg/SabFsKS5du

## Role colors

Roles have their own palette so they stay distinguishable in member lists.

<!-- tokens:discord.roles -->
| Role | Color | Note |
| --- | --- | --- |
| admin | `#ff0076` |  |
| moderator | `#ff00d8` |  |
| supporter | `#a54aff` |  |
| developer | `#2a74ff` |  |
| birthday | `#f7c249` |  |
| booster | `#01f37a` |  |
| lol | `#c4a15b` | League of Legends team |
| cosmo | `#e3502b` | Open decision: differs from color.orange |
<!-- /tokens -->

:::caution[Open decision]
The role palette is separate from the core palette, and Cosmo's role (`discord.role.cosmo`) differs from brand orange (`color.orange`). Align or keep separate? See [Open decisions](./open-decisions.md).
:::

## Cosmo (bot)

- Name: **Cosmo**. Avatar: the Cosmo pixel sprite.
- Messages follow [Cosmo's voice](./voice.md#cosmos-voice): lowercase, short, dry.
- System info (XP, levels, Wrapped) uses HUD style labels: `COSMO // TRANSMISSION`, `LVL 12`, `70H TOTAL`.

## Embeds

- Side color: brand violet for general, cyan for info, orange for alerts and Cosmo highlights.
- Title short and uppercase-friendly; body in sentence case; footer as a HUD label (`NR NETWORK · SECTOR CH`).

## Banners and event art

Dark starfield, one mascot or planet, headline in the display font (uppercase), one HUD label. Use templates and assets from [downloads](/downloads/).
