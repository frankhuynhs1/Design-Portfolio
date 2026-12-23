/** Safari, and every browser on iPhone and iPad. The styles use the same test: @supports (font: -apple-system-body) */
export const isSafari = () => CSS.supports("font: -apple-system-body");
