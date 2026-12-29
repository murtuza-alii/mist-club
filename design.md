# MIST / CLUB — UI Design Guide

## Product direction

MIST / CLUB is a launch storefront for pocket-sized fragrance mists in India. The experience should feel like a small personal ritual: warm, tactile, playful, and considered. It uses editorial product photography cues, generous space, soft botanical colors, and short conversational copy to make the product feel approachable and giftable.

The page takes broad ecommerce cues from premium beauty storefronts—clear product discovery, scent-led product cards, and a low-friction bag—while giving this launch its own identity. The peach bottle, rounded forms, paper-like backgrounds, and relaxed serif headlines are the distinctive visual anchors.

## Color palette

| Token / use | Hex | Description |
| --- | --- | --- |
| `--paper` / page canvas | `#F5F2EB` | Warm, lightly creamy neutral used across the main page. |
| `--white` / warm white | `#FFFDFA` | Soft white highlight for product surfaces and text. |
| `--ink` / primary text | `#25231F` | Near-black with a warm brown cast; used for headings and primary buttons. |
| `--muted` / secondary text | `#77736D` | Mid warm gray for supporting copy and labels. |
| `--line` / borders | `#DCD7CE` | Quiet stone divider color. |
| `--peach` / hero bottle | `#F0B9A8` | The signature product color: juicy, soft, and friendly. |
| `--green` / product accent | `#DBE3C4` | Muted botanical green that balances the warm bottle colors. |
| Accent coral | `#CC806A` | Headline emphasis, small sparks, and selected editorial details. |
| Deep botanical | `#29362B` | Announcement strip and footer background. |

### Section colors

- **Hero:** warm paper canvas, pale sage sun disc, and a dimensional peach bottle.
- **Product discovery:** three muted pastel blocks—rose `#EAD5CC`, lemon `#E8E2C8`, and lilac `#DBD8E4`—to distinguish scent moods without making the range feel fragmented.
- **Snap it on:** pale botanical green `#DFE5D3`, with the phone and bottle rendered as the interaction focus.
- **Product details:** a warm blush backdrop `#EEDED1` behind a sage bottle illustration.
- **Build the drop:** soft sand `#E8DED3`, with a warm white voting card for focus and readability.
- **Footer:** deep botanical green with warm ivory type.

### Color behavior

Keep the overall page low contrast in saturation, then use the peach/coral accent sparingly for key emphasis. Use the dark ink color for readable body copy and primary actions. Do not add bright colors to small text or rely on color alone to signal a selected vote; the selected choice also gets a border, tinted background, and check mark.

## Typography

- **Display and product titles:** Playfair Display, regular weight. Its editorial character gives the scent brand a softer, more personal voice.
- **Navigation, body, controls, and labels:** DM Sans. It keeps small ecommerce details crisp and contemporary.
- **Headlines:** large, tight leading, and negative letter spacing. Use italics as a deliberate accent for a single phrase, not as body styling.
- **Eyebrows and micro-labels:** uppercase DM Sans with generous tracking. They establish product and section context without competing with the main headline.
- **Body copy:** short lines and relaxed line height. Use muted gray for supporting copy while keeping important product details and prices in the primary ink color.

## Layout and placement

### Global shell

The announcement strip sits above the main navigation. It uses a deep green fill, compact centered messaging, and one coral-tinted link. The sticky navigation uses the paper canvas with a translucent blur, a left-aligned `mist/club` wordmark, centered section links, and a compact bag count on the right. On narrow screens, the section links collapse behind a menu button while the wordmark and bag remain visible.

Content uses a centered maximum width of about 1240 px. Desktop gutters are generous; at smaller widths, the page keeps consistent side margins and stacks content into a single column. Section boundaries are communicated through background color and spacing rather than heavy borders.

### Hero

The hero is a two-column composition. The left side carries the eyebrow, two-line editorial headline, short explanation, primary shop action, secondary interaction link, and a small brand-proof detail. The right side is a product still life: a peach bottle over a sage disc, surrounded by thin orbital lines and a few small annotations. The bottle is the strongest visual weight and stays close to the center of its half.

The mobile hero becomes a vertical flow: copy first, bottle illustration second. The headline remains the first visual stop, and the illustration gets its own compact stage below the actions.

### Product discovery

Three equal-width product cards sit in a row on desktop. Each card contains a large pastel product stage, a small scent-mood label, a centered bottle illustration, a product number, then a separate name, scent notes, price, and add-to-bag action. Keep the art area larger than the text area so product color and bottle shape lead.

On mobile, cards stack vertically and use a taller product stage. Prices stay aligned to the right of each product name block. The add action spans the card width for an easy touch target.

### Snap it on interaction

The feature section is split between an explanation on the left and a phone interaction stage on the right. The phone illustration sits behind the draggable bottle. Leave clear space around both so the relationship between the two objects is obvious. The instruction and join action stay in the copy column.

The bottle is draggable by pointer or touch. As it nears the phone, the phone brightens and scales slightly to signal a valid target. On release inside the target, the bottle moves into place, the “click” confirmation appears, and the waitlist dialog opens. Clicking the bottle without dragging also opens the dialog, providing a direct alternative. The phone and bottle are CSS illustrations, not product photography.

On mobile, the copy precedes a shorter interaction stage. Keep the phone and bottle within the viewport width and preserve enough separation for the drag gesture.

### Product details

This section uses a two-column image-and-copy layout. The left panel contains a sage bottle, blush circle, and a small handwritten-feeling note. The right panel presents the benefit headline, supporting copy, and three numbered product details. The divider list is intentionally quiet; numbers and labels make the content easy to scan.

At mobile widths, the illustration moves above the copy and details list.

### Build the drop voting feature

The voting section has a sand background. The heading and short explanation share one row on wide screens; the voting card anchors below them. The card begins with a small section identity row, then scent choices, bottle color choices, and a primary vote action. Scent choices use compact swatches with a title and three mood descriptors. Color choices use labeled circular swatches.

Selection state includes an outline, a subtly tinted surface, and a visible check mark for scent cards. Selected color swatches gain an outline. After voting, replace the form with a concise confirmation panel and a change-vote action. On mobile, the explanatory copy stacks beneath the heading and scent choices become full-width rows.

The current implementation saves one choice to local browser storage. It does not send the vote to a shared service, so no community totals or winner are displayed.

### Newsletter and footer

The newsletter prompt is a light, open section with a coral spark, editorial headline, and a single email field. Keep its copy low-pressure. The footer returns to deep green and groups the wordmark, a short sign-off, and a few simple links. A small uppercase brand line sits below a subtle divider.

## Motion and interaction language

- Use short, clear transitions for hover, press, selection, and drawer states. The palette and copy should remain the focus.
- Product card bottles lift only on devices with a fine hover pointer.
- Buttons compress slightly on press to confirm input.
- The bag slides in from the right; a scrim dims the page behind it. Escape and the close control dismiss it.
- The phone target responds to proximity during the drag. The bottle’s final movement explains where it belongs and provides a clear success moment.
- Voting selection changes are quick and state-focused. Do not stagger the form controls or delay the vote button.
- Respect `prefers-reduced-motion` by minimizing movement and transition duration.

## Responsive breakpoints

- **Above 800 px:** full navigation, wide hero, horizontal product cards, and split feature/detail sections.
- **560–800 px:** reduced gutters and typography, while preserving most two-column compositions.
- **560 px and below:** mobile navigation, stacked hero and content sections, full-width product cards, and a compact vote panel.

Use responsive type sizing rather than fixed desktop sizes where practical. Keep navigation and action targets comfortable for touch and prevent illustrations from pushing the page wider than the viewport.

## Content and product presentation

- Product names are short and mood-led: **Soft Hours**, **Sun Day**, and **Afterglow**.
- Each scent is described with three evocative notes rather than technical fragrance jargon.
- Prices currently display as ₹499 to establish an India-first storefront direction.
- The page frames the products as pocket fragrance mists. Product efficacy, ingredients, safety, and shipping claims should be added only when confirmed product facts are available.
- Waitlist, newsletter, and checkout controls are explicitly preview-only until connected to real services. Keep this distinction visible in the interface.

## Accessibility notes

- Use semantic landmarks, headings, labels, and fieldsets; retain visible focus indicators when refining styles.
- Keep the draggable bottle’s accessible label and provide its visible join button as an alternative interaction.
- Use live regions for drag confirmation and vote feedback.
- Preserve labels for the scent and bottle color choices. Maintain readable text contrast on pastel surfaces.
- Do not encode selection only through color; keep the check mark, outline, and checked input state.
- Maintain reduced-motion support and ensure the bag can be closed with Escape.

## Source files

- `index.html` — page structure and content
- `styles.css` — palette, layouts, typography, responsive behavior, and transitions
- `app.js` — drag-to-snap, waitlist preview, voting state, and local preview bag
