---
parent: high-level-design
prefix: THEME
---

# Theme

## Context and Design Philosophy

The dashboard stays open all day beside other windows, so it has to suit both a bright and a dark desktop. `theme` decides whether the page is light or dark, and draws the backdrop that everything else sits on.

## Which theme is used

The user's own choice comes first. Until they make one, the dashboard follows the operating system, including when it changes while the page is open.

A toggle in the header switches between light and dark. Using it is a choice, which the browser remembers and which then holds whatever the operating system does. The toggle shows the theme it would switch to: a moon in light mode, a sun in dark mode.

## One theme for the whole page

There is one current theme. It is held in one place, and every part of the page reads it from there, so all of them change together. Nothing keeps its own copy, because a copy can miss a change and leave part of the page in the wrong theme.

The right theme is in place before anything is drawn, so a reload in dark mode never flashes light.

## Backdrop

The page has a floral pattern behind it and flowers around the API key form, each with a version for light and dark. They are decoration: they never cover text or take clicks.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Default theme | Follow the operating system | Always light | It matches the windows around the dashboard without any setup |
| Where the theme is held | Once, shared by the page | Each component works it out and watches for changes | Separate copies can disagree |
| First paint | Set the theme before the page is drawn | Set it once the app has started | Starting the app takes long enough for the wrong theme to be seen |

## Open Questions & Future Decisions

### Deferred

1. A way back to following the operating system after choosing a theme.
2. A calmer backdrop in light mode.

## References

- [High-level design](../../high-level-design.md): plain React state.
