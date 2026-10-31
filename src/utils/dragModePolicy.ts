/** The only modes with drag-and-drop as of the 2026-10-31 product decision. */
export const DRAG_ENABLED_CATEGORY_KEYS = ['Babblarna','Teckenspråk Alfabet'] as const;
export function canUseDragDrop(canonicalCategory:string):boolean {
 return (DRAG_ENABLED_CATEGORY_KEYS as readonly string[]).includes(canonicalCategory);
}
