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

## Components and behavior

- Build pages from a title and actions, optional filters or metrics, and clearly separated content regions. Use secondary or text actions for table rows. Arrange four metrics evenly when space permits and reflow on smaller screens.
- Provide clear default, hover, focus, active, selected, disabled, loading, empty, and error states where relevant. Connect controls to observable behavior or identify them as illustrative. Keep displayed counts, filters, and sample data consistent.
- Use explicit labels, meaningful error messages, and programmatic associations for form controls. Preserve user input when validation fails. Use native controls where suitable.
- Make interactions keyboard operable, keep focus visible, and use appropriate accessible names and state. Dialogs move focus inside and restore it on close; destructive actions explain their consequences. For tables, expose the current sort direction on the active column and make overflow keyboard accessible.
- Use restrained motion for state changes: the reference uses 100 ms for immediate feedback, 150 ms for state changes, and approximately 160–180 ms for notification and drawer entry. Respect reduced-motion preferences and do not rely on animation to convey meaning.
- Reflow layouts and actions for narrow screens. If a table must scroll horizontally, offer a visible cue and keep the scroll region accessible to keyboard users. Verify content at the actual target breakpoints.

## Reference project integration

When working in the original zero-build Gear Design project, `index.html` contains the specification and views; `css/foundation.css`, `css/components.css`, and `css/extended.css` define styles; `js/` contains interactions; icons live under `assets/icons/`. Follow existing load order and relative asset paths. For new views, connect the navigation, hash route, and focus behavior. Do not copy these file paths or class names into an unrelated project without checking its structure.

## Verify

Run the target project's relevant checks. In the reference project, run `python tests/check_project.py` when Python and Node are available; this checks static integrity and JavaScript syntax, not visual or accessibility conformance. Where browser access is available, inspect the changed pages at desktop and narrow widths, exercise key interactions and keyboard focus, and check light/dark contrast. Report any checks that could not be performed and distinguish examples from implemented product functionality.
