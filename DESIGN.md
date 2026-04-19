# Design Brief: Sparkon

**Purpose**: Safe, anonymous stranger chat. Users skip friction (no email), feel instant connection through matching and real-time chat. Design must build trust while delivering energy.

**Tone**: Playful yet trustworthy. Energetic modern minimalism with warmth. Vibrant tech (Linear, Discord) meets human-first (Bumble, BeReal). Approachable, never corporate or cold.

**Differentiation**: Warm golden-orange primary with cool violet secondary creates distinctive, memorable color pairing rare in chat apps. Combined with rounded geometry, responsive scaling, and subtle micro-interactions (connection sparkle, typing pulse), the visual identity stands out across all device sizes.

## Palette

| Token | OKLCH (Light) | OKLCH (Dark) | Usage |
|-------|---------------|--------------|-------|
| Primary | `65 0.19 51` | `72 0.19 51` | CTA buttons, active states, header accent |
| Secondary | `58 0.15 310` | `68 0.15 310` | Secondary actions, trust accents |
| Accent | `72 0.25 120` | `78 0.25 120` | Match sparkle, highlights, live indicators |
| Neutral BG | `99 0 0` | `12 0 0` | Page background |
| Card | `97 0 0` | `16 0 0` | Chat messages, profile cards, modals |
| Muted | `92 0 0` | `24 0 0` | Disabled states, secondary text |
| Success | `62 0.16 153` | `68 0.16 153` | Match confirmed, connection status |
| Destructive | `55 0.19 25` | `62 0.19 25` | Report, disconnect, warnings |

## Typography

| Role | Font | Usage |
|------|------|-------|
| Display | Bricolage Grotesque | Headings, hero CTA, user names (bold, rounded, youthful) |
| Body | DM Sans | Messages, UI text, form inputs (clean, modern, legible) |
| Mono | Geist Mono | Timestamps, connection IDs, code blocks |

## Responsive Design

| Breakpoint | Device | Key Changes |
|------------|--------|-------------|
| sm (640px) | Mobile (landscape, larger phones) | Interest tags grid increases cols, input field adjusts |
| md (768px) | Tablet (portrait), small desktop | Video tiles go 2-col grid, message bubbles widen, nav expands |
| lg (1024px) | Tablet (landscape), desktop | Full 2-col chat layout, video spacing increases |
| xl (1280px) | Desktop | Maximum container width, full feature density |

## Structural Zones

| Zone | Surface | Detail |
|------|---------|--------|
| Header | Sticky, `bg-card` with `border-b` | Compact on mobile (2.75rem h), logo+menu hamburger. Desktop: full nav visible. Always sticky for chat/input access. |
| Main Content | `bg-background` | Mobile: full bleed (1rem side padding). Tablet: centered max-width. Chat area breathing space (1-1.5rem margins). |
| Hero Section | `bg-background` with card accents | Mobile: single col, compact blobs, title clamp(2rem, 5vw, 4rem). Tablet: 2-col layout with feature cards. No overflow on mobile. |
| Video Tiles | Single stack on mobile, 2-col on tablet | Each tile 100% width on mobile, 50% on tablet (minus gap). Aspect ratio maintained (16:9). Fallback video frames on permission deny. |
| Chat Messages | `bg-card` with shadow-subtle | Own messages: right-aligned, primary background. Others: left-aligned, muted background. Bubbles maintain 12px radius, text overflow wraps. Own/other differentiation via color + alignment. |
| Message Input | Sticky bottom on mobile, scrolled on tablet | Mobile: full width with 1rem margin, keyboard-safe padding bottom. Input field 2.75rem min-height (touch-friendly). Button alongside or stacked if space tight. |
| Safety Banner | Top dismissible | Compact pill on mobile, full banner on tablet. Always visible at session start. Icon + text, close button. |
| Footer | `bg-muted/20` with `border-t` | Mobile: single col links. Tablet: horizontal layout. Visible only on lobby/info pages, not chat. |

## Spacing & Rhythm

**Grid**: 4px base unit. Padding in multiples: 8px (xs), 16px (sm), 24px (md), 32px (lg).
**Mobile density**: Compact. Cards 0.75rem padding, inter-card 0.75rem. Input area 1rem.
**Tablet density**: Medium. Cards 1rem padding, inter-card 1rem. Input area 1.5rem.
**Breathing**: Hero 1.5rem top (mobile), 2rem (tablet). Chat section 1rem margins (mobile), 1.5-2rem (tablet).
**Touch targets**: All interactive elements min-height/width 2.75rem (44px) on mobile, 2.5rem on tablet.

## Component Patterns

| Component | Treatment |
|-----------|-----------|
| Buttons | Rounded-full or rounded-lg. Primary = orange with white text. All `touch-target` class (44px min). Hover: opacity-90 + scale-[0.98]. |
| Input Fields | Rounded-md, `bg-input`, `border-border`. Mobile: full width. Focus ring in primary color. Min-height 2.75rem. |
| Message Bubbles | Rounded-lg, `shadow-subtle`. Own messages right-aligned with primary background. Others left-aligned with muted background. Padding 0.75rem mobile, 1rem tablet. Responsive font size. |
| Active Indicator | Green dot + "Connected" label. Pulse-subtle animation. Compact on mobile (0.5rem dot), normal on tablet (0.75rem). |
| Typing Indicator | Three-dot animation, rounded-full, `text-muted-foreground`. Slide-up entrance. Scales down on mobile. |
| Interest Tags | Rounded-full pills, `bg-secondary/10` with `text-secondary` border. Tag-grid class auto-reflows: 4-5 cols on mobile, 6-8 on tablet. Touch-friendly height 2.5rem. |
| Video Tiles | video-grid class: 1 col mobile, 2 col tablet. Square or 16:9 aspect ratio. Frame border in card color, subtle shadow-md. Camera OFF placeholder: muted background with icon center. |
| Modals | `bg-popover` with subtle backdrop blur. Mobile: full screen minus 1rem margins. Tablet: centered, max-width 500px. Close button top-right. |

## Motion

**Entrance**: Fade-in (300ms) on page load. Slide-up (400ms) on new messages. Scale-in (300ms) for modals.
**Interaction**: Buttons scale 0.98 on press, 150ms. Smooth transitions on all state changes (transition-smooth class).
**Live**: Pulse-subtle on active user badge (2s cycle). Typing bubble dots animate within 1.2s cycle.
**Feedback**: Spark animation (600ms ease-out) on match found. Toast notifications slide-in from top-right (300ms).
**Connection**: Fade-in for chat initiation, subtle pulse on "waiting for response."

## Shadows & Depth

**Light Mode**: Subtle, neutral blacks. subtle (1px/2px 4% opacity), sm (1px/3px 8% opacity), md (4px/8px 12% opacity), lg (10px/20px 15% opacity).
**Dark Mode**: Stronger, to maintain depth perception. subtle (1px/2px 20% opacity), sm (1px/3px 30% opacity), md (4px/8px 40% opacity), lg (10px/20px 50% opacity).
**Usage**: Cards default shadow-subtle. Elevated elements (modals, popovers, video tiles) use shadow-md or shadow-lg.

## Constraints

- No dark gradients or neon glows. Gradients only on text (hero headline optional).
- All interactive elements must have clear focus states (ring-primary, min ring-offset 2px).
- Chat bubbles must maintain readability: contrast ratio 4.5:1 minimum.
- Avoid animation paralysis: max 3 concurrent animations per view.
- No arbitrary colors: use semantic tokens exclusively (primary, secondary, accent, destructive, success).
- Mobile-first breakpoints: design for 320px+ mobile, then enhance at 640px, 768px, 1024px+.
- Keyboard safety on mobile: input area min 1rem margin-bottom to prevent keyboard overlap.
- Video tiles maintain aspect ratio; no distortion on scale.

## Signature Detail

**Spark accent on match**: When a user finds a match, the connection badge animates with a lime-green radial burst (spark animation, 600ms, ease-out). Reinforces brand moment and delights users across all screen sizes.
**Responsive hero**: Title uses fluid typography (clamp) to scale elegantly from 2rem on mobile to 4rem on desktop.
**Touch-first on mobile**: All buttons and interactive elements 44px minimum, with ample padding for fat-finger safety.
