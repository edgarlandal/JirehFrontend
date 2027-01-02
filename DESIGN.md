---
"name": "Jireh CRM"
"description": "Client-centered workspace using Jireh's reusable brand palette."
"colors":
  "brand-navy": "#0A2240"
  "brand-cyan": "#00A3E0"
  "brand-cobalt": "#005596"
  "brand-orange": "#E88215"
  "brand-off-white": "#FAFAFA"
  "background": "{colors.brand-off-white}"
  "card": "#FFFFFF"
  "foreground": "{colors.brand-navy}"
  "primary": "{colors.brand-cobalt}"
  "primary-foreground": "{colors.brand-off-white}"
  "secondary": "#E9F6FB"
  "secondary-foreground": "{colors.brand-navy}"
  "muted": "#EDF3F7"
  "muted-foreground": "#52677D"
  "accent": "#E5F6FC"
  "accent-foreground": "{colors.brand-navy}"
  "destructive": "oklch(0.577 0.245 27.325)"
  "border": "#D7E1E9"
  "input": "#7F93A6"
  "ring": "{colors.brand-cobalt}"
  "emerald-50": "oklch(97.9% 0.021 166.113)"
  "emerald-800": "oklch(43.2% 0.095 166.913)"
  "red-50": "oklch(97.1% 0.013 17.38)"
  "red-800": "oklch(44.4% 0.177 26.899)"
  "amber-50": "oklch(98.7% 0.022 95.277)"
  "amber-900": "oklch(41.4% 0.112 45.904)"
"typography":
  "headline":
    "fontFamily": "ui-sans-serif, system-ui, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\""
    "fontSize": "1.875rem"
    "fontWeight": 600
    "lineHeight": "2.25rem"
    "letterSpacing": "-0.025em"
  "headline-mobile":
    "fontSize": "1.5rem"
    "fontWeight": 600
    "lineHeight": "2rem"
    "letterSpacing": "-0.025em"
  "body":
    "fontFamily": "ui-sans-serif, system-ui, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\""
    "fontSize": "0.875rem"
    "fontWeight": 400
    "lineHeight": "1.25rem"
  "label":
    "fontSize": "0.875rem"
    "fontWeight": 500
    "lineHeight": "1.25rem"
  "caption":
    "fontSize": "0.75rem"
    "lineHeight": "1rem"
"rounded":
  "md": "8px"
  "lg": "10px"
  "xl": "14px"
"spacing":
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
"components":
  "button-primary":
    "backgroundColor": "{colors.primary}"
    "textColor": "{colors.primary-foreground}"
    "rounded": "{rounded.md}"
    "typography": "{typography.label}"
    "height": "36px"
    "padding": "8px 16px"
  "button-outline":
    "backgroundColor": "{colors.card}"
    "textColor": "{colors.foreground}"
    "rounded": "{rounded.md}"
    "height": "36px"
    "padding": "8px 16px"
  "button-secondary":
    "backgroundColor": "{colors.secondary}"
    "textColor": "{colors.secondary-foreground}"
    "rounded": "{rounded.md}"
    "height": "36px"
    "padding": "8px 16px"
  "button-destructive":
    "backgroundColor": "{colors.destructive}"
    "textColor": "#fff"
    "rounded": "{rounded.md}"
    "height": "36px"
    "padding": "8px 16px"
  "button-ghost":
    "backgroundColor": "transparent"
    "textColor": "{colors.foreground}"
    "rounded": "{rounded.md}"
    "height": "36px"
    "padding": "8px 16px"
  "button-link":
    "backgroundColor": "transparent"
    "textColor": "{colors.primary}"
    "rounded": "{rounded.md}"
    "height": "36px"
    "padding": "8px 16px"
  "input":
    "backgroundColor": "{colors.card}"
    "textColor": "{colors.foreground}"
    "rounded": "{rounded.md}"
    "typography": "{typography.body}"
    "padding": "0 12px"
  "status-positive":
    "backgroundColor": "{colors.emerald-50}"
    "textColor": "{colors.emerald-800}"
    "rounded": "{rounded.md}"
    "padding": "4px 8px"
  "navigation-active":
    "backgroundColor": "rgb(255 255 255 / 10%)"
    "textColor": "{colors.brand-off-white}"
    "padding": "0 20px"
  "inline-form":
    "backgroundColor": "{colors.background}"
    "textColor": "{colors.foreground}"
    "rounded": "{rounded.lg}"
    "padding": "20px"
---

# Design System: Jireh CRM

## Overview

A readable workspace organized around clients, using Jireh's navy, cyan, cobalt, orange and off-white brand palette. Density supports everyday forms and records; color identifies hierarchy, actions, and status.

**Key Characteristics:**

- Cobalt for actions and focus, navy for text and navigation, white panels on off-white, and restrained cyan and orange accents.
- Compact controls with explicit labels and inline forms.
- Semantic status color accompanied by readable text.

Evidence: palette tokens are defined in src/app/globals.css and used by shared controls, navigation, and the login surface. Tailwind defaults were checked in the installed theme.css. Status colors remain semantic and are accompanied by labels.

## Colors

Brand primitives are reusable CSS variables: navy (#0A2240), cyan (#00A3E0), cobalt (#005596), orange (#E88215), and off-white (#FAFAFA). The semantic theme maps primary actions and focus to cobalt, main text to navy, the page to off-white and panels to white. Orange marks the current location (navigation and tabs) and the wordmark. Orange and cyan lack contrast as text on light surfaces: use them as text only on navy. The sign-in panel's ascending bars are the single expressive element.

Emerald identifies positive states, amber waiting states, and red urgency or errors. StatusBadge defines the actual mapping; labels accompany every status. Destructive remains a shared semantic token. There is no dark theme.

## Typography

Use the system sans stack. Page headings use headline-mobile below the small breakpoint and headline above it. Body and controls use body/label; secondary metadata uses caption. Descriptions use a looser line height (24px). The login introduction alone uses a larger heading (36px, weight 600, line height 1.25). Section headings are compact (18px, weight 600). No separate display or monospace family is installed.

## Layout

The app becomes a two-column layout at the large breakpoint (64rem): a sticky navy sidebar (232px) and a flexible main region, capped at 72rem. Main padding is 20px horizontally and 32px vertically, then 32px horizontally at 40rem, and 40px on both axes at 64rem. Below the large breakpoint, navigation collapses to a compact top bar with the sections in a second row that can scroll horizontally. At 80rem the client page places its data (260px) beside the follow-up panel; below that they stack. Headers wrap; client-detail tabs can scroll horizontally. Forms usually cap at 42rem and pair fields at the small breakpoint. The login form caps at 24rem; its introduction panel appears at 64rem.

## Elevation & Depth

White panels, borders, dividers and pale neutral fills establish grouping. Surfaces have no shadow. Focus rings are interaction feedback rather than surface depth. Exact shadow and transition values are in the sidecar.

## Shapes

Controls and badges use the medium radius; notices and inline forms use the large radius; panels use the extra-large radius. Thin borders and divided rows maintain a restrained rectangular form language. Icons use the existing Lucide outline family, usually 16?18px.

## Components

Buttons retain the scaffold's primary, outline, secondary, destructive, ghost and link variants; the sidecar includes each. Default height is 36px; login submit is 44px. Hover changes background or underline; focus uses a three-pixel ring; disabled buttons reduce opacity and suppress pointer events. Most CRM actions use primary, outline or ghost.

Inputs and native selects share a 44px minimum height, medium radius and one-pixel border. Textareas resize vertically with a 112px minimum height. Focus changes the border and adds a two-pixel outline; disabled fields halve opacity. Labels remain outside the field.

Status badges pair small medium-weight text with lightly tinted backgrounds. Client navigation marks the active row with an orange bar; detail navigation uses an orange bottom border. Inline forms are off-white containers with 20px padding inside white panels. Interactions are a timeline with one icon per channel, appointments lead with a navy date block, and ticket comments read as a conversation with the user's own on the right. Other lists use separators rather than individual cards. Confirmations use ConfirmDialog, a centered native dialog over a translucent navy backdrop, and only precede actions that take something away. Loading skeleton pulses respect reduced-motion preference; there is no decorative motion.

## Do's and Don'ts

- Do reuse semantic CSS variables and the shared controls.
- Do keep labels, pending states, errors and useful empty states visible.
- Do retain keyboard focus and the responsive navigation controls.
- Don't use status color as the only way to convey meaning.
- Don't add decorative motion or unrelated display fonts to this workspace.
- Don't treat source inspection as visual approval.
