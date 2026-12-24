---
name: gear-design-skill
description: Apply the Gear Design visual language, layout tokens, accessible interaction patterns, and component conventions when creating or modifying a page, component, or prototype that the user asks to match Gear Design.
---

# Gear Design

Use this skill when the user asks for the Gear Design style or wants work on a project that uses it. Preserve the user's requirements, content, technology choices, and existing project conventions. Apply the design language to the requested task rather than converting the project to a particular framework.

## Start with the source of truth

1. Inspect the target project and its instructions. If the Gear Design reference project is available, read its design specification and the relevant existing components before editing; reuse its tokens, assets, and patterns where appropriate. The reference may evolve, so prefer its current implementation over a stale example in this skill.
2. Determine the page's main action, content hierarchy, states, and responsive needs. Use realistic content and avoid implying that example data or unfinished actions are connected to a live service.
3. If the reference project is unavailable, use the portable design guidance below. Adapt token and component names to the target stack instead of assuming Gear Design CSS classes or icon files exist.

## Visual language

- Use a restrained, compact application interface: clear headings, neutral layered surfaces, thin borders, modest radii, and a single prominent page action. Let spacing and typography establish hierarchy.
- Use semantic color tokens for canvas, surface, panel, text, muted text, borders, brand, success, warning, danger, and focus. Support light and dark appearances when the target supports them; never communicate status through color alone.
- Start with a 4 px spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, and 48 px. Related elements typically use 4–8 px; form fields use about 16 px; sibling page sections typically use 24 px. Adjust deliberately to the content and available space.
- The reference uses a 13 px body baseline, a 11–22 px type scale, 4/6/8/12 px radii, and 28/32/36 px compact controls. These are starting points: maintain readability and appropriate pointer targets in the target context.
- Use existing icons where possible. Decorative icons are hidden from assistive technology; icon-only actions need accessible names. Do not invent missing assets or assume a fixed asset path in another project.

## Container spacing

- Separate independent bordered containers from the window edge and each other. Use the parent grid/flex gap rather than arbitrary per-child margins: desktop shell gutter 12px, sibling shell gap 12px, section gap 16px, section padding 24px; narrow shell values 8/8/12/16px (12px inner padding below 480px). Reuse 4px spacing tokens; these are defaults, not fixed dimensions for all products.
- Use one border and radius around an independent surface. Leave a visible strip of canvas between neighboring panels; do not stack touching or doubled borders. Structure inside the same logical component (table rows, tree items, tabs, header/footer of a card) does not need an outer frame or individual margins. Nest only where logically useful.
- The source example uses css/layout.css after other styles: an inset sticky sidebar and topbar, independent content sections, and an inset narrow-screen drawer. Preserve document scrolling and keyboard focus; align gutters and verify wide/narrow layout without horizontal overflow.

## Components and behavior

- Build pages from a title and actions, optional filters or metrics, and clearly separated content regions. Use secondary or text actions for table rows. Arrange four metrics evenly when space permits and reflow on smaller screens.
- Provide clear default, hover, focus, active, selected, disabled, loading, empty, and error states where relevant. Connect controls to observable behavior or identify them as illustrative. Keep displayed counts, filters, and sample data consistent.
- Use explicit labels, meaningful error messages, and programmatic associations for form controls. Preserve user input when validation fails. Use native controls where suitable.
- Make interactions keyboard operable, keep focus visible, and use appropriate accessible names and state. Dialogs move focus inside and restore it on close; destructive actions explain their consequences. For tables, expose the current sort direction on the active column and make overflow keyboard accessible.
- Use restrained motion for state changes: the reference uses 100 ms for immediate feedback, 150 ms for state changes, and approximately 160–180 ms for notification and drawer entry. Respect reduced-motion preferences and do not rely on animation to convey meaning.
- Reflow layouts and actions for narrow screens. If a table must scroll horizontally, offer a visible cue and keep the scroll region accessible to keyboard users. Verify content at the actual target breakpoints.

## Optional palette families

- Keep the default plant orange unless the product explicitly chooses another palette. Light/dark appearance is independent of palette (orange, green, blue, mist, apricot). Persist the user's selection and preserve keyboard focus.
- Mist (deep blue #4B74B0, mist blue #9DC3E0, muted violet #9C8FBD) suits GIS and research; Apricot (deep blue #4B74B0, light gray #D0D2D5, pale apricot #F7DCBD) suits personal productivity. The swatches are inspiration colors, not direct button or text colors.
- Use accent scale/brand/brand-solid/on-brand for actions, palette-secondary/palette-support only for tinted backgrounds or other supportive elements. Use series-1/2/3 for data categories, with labels and numerical values; their deep/light variants contrast with neutral surfaces. Keep success, warning, danger, and focus semantic and independent of category colors.
- Verify normal text and button labels at 4.5:1 or better (WCAG AA); informative marks and focus indicators at 3:1 or better against adjacent surfaces. Do not put white text on pastel swatches. The reference supplies the palettes, preview and token overrides in css/palettes.css.

## Application sidebar patterns

- Choose one standard navigation column for shallow pages (240–280px); choose a resource tree for hierarchical projects/categories; choose a two-level workbench for independent modules (48px icon rail + 200–264px contextual panel). Do not use two rails for a simple page.
- Keep product identity, global search or one main action at the top; let the navigation body scroll independently; anchor account and meaningful connection state at the bottom. Use a neutral selected background plus one small semantic brand marker, consistent 16px icons, 32px compact rows, and right-aligned tabular counts. Use only actionable metrics, with text equivalents.
- Use native links for real routes and aria-current="page" on the current route. Disclosure navigation can use details/summary and nested lists; do not mark it as an ARIA tree unless implementing the full tree keyboard contract. Icon-only module buttons need accessible names and aria-pressed or appropriate tab semantics, with their corresponding panel shown and inactive panels hidden.
- Keep each module's resource selection and expansion independent; preserve keyboard focus and do not rely on hover. On touch use at least 44px targets as space permits; on narrow screens turn the actual application sidebar into a labeled, dismissible drawer with focus restoration. Do not substitute horizontal scrolling for accessible navigation.
- In the current reference, see #sidebars (standard, tree, workbench). Copy relevant markup and load css/sidebar-patterns.css after the existing styles; js/sidebar-patterns.js illustrates sample selection, search and module switching. Integrate real routes, data and statuses in the consuming product.

## Reference project integration

When working in the original zero-build Gear Design project, `index.html` contains the specification and views; `css/foundation.css`, `css/components.css`, and `css/extended.css` define styles; `js/` contains interactions; icons live under `assets/icons/`. Follow existing load order and relative asset paths. For new views, connect the navigation, hash route, and focus behavior. Do not copy these file paths or class names into an unrelated project without checking its structure.

## Verify

Run the target project's relevant checks. In the reference project, run `python tests/check_project.py` when Python and Node are available; this checks static integrity and JavaScript syntax, not visual or accessibility conformance. Where browser access is available, inspect the changed pages at desktop and narrow widths, exercise key interactions and keyboard focus, and check light/dark contrast. Report any checks that could not be performed and distinguish examples from implemented product functionality.
