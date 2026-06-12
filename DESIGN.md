# DESIGN.md — R.A.G.E. Launch Website (Screen 3)
 
## Identity
 
This is NOT the product UI. This is the launch page that appears AFTER a glitch transition
from the dark RAGE application interface. The maximum contrast between Screen 1 (dark,
crimson, terminal) and Screen 3 (off-white, brutalist, editorial) IS the design decision.
Do not soften it. Do not introduce dark surfaces, glows, or gradients here.
 
Design language: Classified Manifesto
Influences: Brutalist editorial weight (Direction A) + Clean tech restraint (Direction C)
The result: a document that feels printed, not rendered.
 
---
 
## Color Tokens
 
--lp-bg:          #F5F2EE   /* off-white paper, not pure white */
--lp-ink:         #111111   /* near-black, not pure black */
--lp-ink-muted:   #555555   /* body copy */
--lp-ink-ghost:   #AAAAAA   /* footnotes, labels, placeholders */
--lp-ink-rule:    #E0DBD4   /* dividers, borders — warm gray */
--lp-accent:      #E8002D   /* crimson — used EXACTLY ONCE as fill, sparingly as text */
--lp-surface:     #FFFFFF   /* input fields only */
--lp-mono:        'JetBrains Mono', monospace
--lp-display:     'Bebas Neue', sans-serif
--lp-body:        'Inter', sans-serif
 
Accent rule: #E8002D appears in MAXIMUM 4 places total across the entire page:
  1. The pre-label text ("EARLY ACCESS OPEN")
  2. The horizontal rule under the headline
  3. The SEND/submit button background
  4. The feature cell numbers (01–06)
Nowhere else. Not in the nav. Not in the footer. Not as hover states.
 
---
 
## Typography Scale
 
Display headline:  Bebas Neue, 80px, line-height 0.92, letter-spacing 1px, color --lp-ink
Display sub:       Bebas Neue, 80px, same — stacked line below headline
Pre-label:         JetBrains Mono, 11px, letter-spacing 3px, color --lp-accent, UPPERCASE
Section label:     JetBrains Mono, 10px, letter-spacing 3px, color --lp-ink-ghost, UPPERCASE
Body copy:         Inter, 15px, line-height 1.7, color --lp-ink-muted, weight 400
Feature title:     Inter, 13px, weight 600, color --lp-ink, letter-spacing -0.2px
Feature desc:      Inter, 11px, color --lp-ink-ghost, line-height 1.5
Feature number:    JetBrains Mono, 10px, color --lp-accent, letter-spacing 1px
Nav logo:          JetBrains Mono, 13px, weight 700, color --lp-ink, letter-spacing 3px
Form note:         Inter, 11px, color --lp-ink-ghost
Footer text:       JetBrains Mono, 11px, color --lp-ink-rule, letter-spacing 2px
 
DO NOT use font-weight 700 anywhere except the nav logo and submit button.
DO NOT use font sizes above 80px.
DO NOT add text shadows or letter-spacing above 3px except in the nav logo.
 
---
 
## Layout & Spacing
 
Page max-width: none — content lives in a left-anchored column, max-width 680px, padding 0 40px
The page does NOT center its content. It is left-anchored like a printed document.
No hero image. No background illustration. No particle effects.
 
Vertical rhythm (top to bottom):
  Nav bar         — 60px tall, border-bottom 1px --lp-ink-rule
  Hero section    — padding-top 60px, padding-bottom 0
  Pre-label       — margin-bottom 20px
  Headline        — line 1 + line 2, no margin between them
  Rule            — 48px wide, 2px tall, background --lp-accent, margin-top 32px, margin-bottom 24px
  Body copy       — margin-bottom 40px
  Countdown       — margin-bottom 32px
  Form            — margin-bottom 0
  Form note       — margin-top 12px, margin-bottom 0
  Divider         — margin 40px 40px — full width minus padding
  Features        — padding-bottom 48px
  Footer          — border-top 1px --lp-ink-rule, padding 20px 40px
 
---
 
## Components
 
### Nav Bar
Height: 60px. Background: --lp-bg. Border-bottom: 1px solid --lp-ink-rule.
Left: logo in JetBrains Mono. Right: version tag in JetBrains Mono, color --lp-ink-ghost.
No nav links. No hamburger. No buttons. Just the two text elements.
 
### Hero Headline
Two stacked lines of Bebas Neue 80px.
Line 1: "COMMAND EVERYTHING." — the word "EVERYTHING." can optionally use color --lp-accent
Line 2: "IT DOESN'T ASK TWICE."
No animation on this text. It loads instantly. Weight is the effect.
 
### Countdown Timer
4 units: DAYS : HRS : MIN : SEC
Each unit: number in Bebas Neue 36px --lp-ink, label in JetBrains Mono 9px --lp-ink-ghost letter-spacing 2px
Separator ":" in Bebas Neue 36px --lp-accent — this is the ONE decorative use of accent outside the 4 rules above (permitted exception)
No background box. No border. No card. Just the numbers floating.
 
### Email Form
Single row: [email input] [submit button] — no gap, flush join, they share one border line
Input: height 48px, padding 0 16px, background --lp-surface, border 1.5px solid --lp-ink-rule,
  border-right: none, font Inter 13px --lp-ink, placeholder --lp-ink-ghost
  focus: border-color --lp-accent (only the left/top/bottom border changes)
Button: height 48px, padding 0 20px, background --lp-accent, border 1.5px solid --lp-accent,
  color #FFFFFF, font JetBrains Mono 11px weight 700 letter-spacing 2px
  hover: background #C0001F, border-color #C0001F — no other effect
Success state: hide the form entirely, show a single line of JetBrains Mono 11px --lp-ink,
  prefixed with "✓ " in --lp-accent, underlined with border-bottom 1px --lp-ink
 
### Feature Grid
3 columns × 2 rows. No card shadows. No border-radius.
Container: display grid, 1px gaps, background --lp-ink-rule (the gap color)
  border: 1px solid --lp-ink-rule
Each cell: background --lp-bg, padding 16px 18px
  number: JetBrains Mono 10px --lp-accent, margin-bottom 6px
  title: Inter 13px weight 600 --lp-ink, margin-bottom 4px
  desc: Inter 11px --lp-ink-ghost, line-height 1.5
No hover states on cells. They are document items, not interactive cards.
 
### Divider
1px solid --lp-ink-rule. Full width within the padded content area.
No label. No icon. Just a line.
 
### Footer
Two text strings, space-between.
Left: "R.A.G.E // 2025" in JetBrains Mono 11px --lp-ink-rule
Right: "Rarely Appreciated Genius Entity" in Inter 11px --lp-ink-ghost
No social links. No legal. No copyright symbol.
 
---
 
## What this page must NOT have
 
- No dark backgrounds anywhere (not even section-level)
- No gradients of any kind
- No glow effects, box-shadows (except input focus ring), or text-shadows
- No illustrations, icons, or decorative SVGs
- No animated text (typewriter, fade-in stagger, etc.) — page loads fully rendered
- No sticky nav
- No modal or overlay
- No scroll animations or parallax
- No testimonials, logos, or social proof sections
- No pricing section
- No more than 4 uses of --lp-accent (#E8002D) across the entire page
- No background color changes between sections — one continuous --lp-bg surface
 
The silence IS the design. Every element that isn't here is load-bearing whitespace.
 
---
 
## Fonts to load (Google Fonts import)
 
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Bebas+Neue&family=Inter:wght@300;400;500;600&display=swap');
 
---
 
## Transition from Screen 1
 
Screen 3 must be positioned `position: absolute; inset: 0; opacity: 0; pointer-events: none`
When revealed: `opacity: 1; pointer-events: all; position: relative`
Transition: `opacity 0.4s ease-in` — no slide, no scale. Just a clean fade from black.
The background color jumping from #0a0a0a (Screen 1) to #F5F2EE (Screen 3) IS intentional.
It should feel like a power surge then a blank page loading.
```
 
---