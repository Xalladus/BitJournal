# Pixel-art contribution guide

Keep Bit Journal's small RPG-world personality rather than replacing it with generic dashboard icons. Use original or appropriately licensed assets; record their provenance and terms before redistribution. Generated artwork is not automatically an assurance of exclusive rights or a license for unrelated third-party material.

## Activity icons

Modern activity icons use a **24 × 24** coordinate grid in `dist/inventory.js`, crisp SVG edges, a transparent field, and a small four-shade palette. Shapes should read at their actual tile size, not only when enlarged. The legacy icon fallback in `dist/sprites.js` uses a coarser **7 × 7** grid; do not mistake that fallback for the target quality of new icons.

- Start with a recognizable silhouette; keep highlights secondary.
- Make related actions distinct: a made bed is not folded wash sheets; hand washing is not a dishwasher.
- Use integer-aligned shapes and avoid blurry gradients, smoothed scaling, labels inside the icon, or excessive tiny details.
- Show two or three candidates for a new activity. Let the owner choose before treating one as canonical.
- Add an accessible activity name in the UI; do not rely on the illustration or color alone.

## Portraits

Portraits use a **48 × 48** SVG canvas composed from head shape, skin, hair, optional hat, facial hair, glasses, and clothing. Extend the existing compositing system rather than generating a whole new head for every combination. Test light and dark colors, bald heads, glasses with facial hair, long styles, and layered clothing. Preserve the separation between appearance and stable contact/profile IDs.

## Daily scenes

Scenes share a detailed fantasy pixel-art world: warm practical light, natural materials, readable composition, and an enchanted tablet rather than a modern computer. The initial set has a recurring young Black protagonist, with an identifiable blue-and-gold outfit adapted to the activity.

- Use wide **3:1** art; keep it wordless. The UI supplies the title and subtitle.
- Check narrow crops, title contrast, and the upper-right gallery button.
- Keep the relevant activity visually clear without turning every scene into a party.
- Preserve accepted scene variants and do not accidentally replace them with rejected drafts.
- Add scene IDs, alt text, image paths, and selection rules together in `dist/daily-scenes.js`.
- Compress assets and check Worker bundle limits. Large originals belong outside the deployable runtime unless deliberately needed.

For any new image, inspect the result at full size and in context. Hands, tools, controllers, body poses, and furniture should make sense. Similar art direction is not permission to copy identifiable artwork from a game.
