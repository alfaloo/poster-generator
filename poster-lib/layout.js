// A4 portrait width at 300 DPI — the typographic scale baseline
const A4_WIDTH = 2480

/**
 * Create a layout object for a poster canvas.
 *
 * @param {number} w - Canvas width in pixels
 * @param {number} h - Canvas height in pixels
 * @param {{ margin?: number, columns?: number, gutter?: number }} options
 * @returns {object} Layout object with margin, canvas, safeArea, scale, column
 */
export function createLayout(w, h, { margin = 0, columns = 1, gutter = 0 } = {}) {
  const safeArea = {
    x: margin,
    y: margin,
    w: w - margin * 2,
    h: h - margin * 2,
  }

  const columnWidth = (safeArea.w - (columns - 1) * gutter) / columns

  return {
    margin,
    canvas: { w, h },
    safeArea,

    /** Scale a typographic point value relative to A4-portrait baseline (2480px wide). */
    scale(pt) {
      return pt * (w / A4_WIDTH)
    },

    /**
     * Return { x, w } for the nth column (0-based) within the safe area.
     *
     * @param {number} n - Column index (0-based)
     * @returns {{ x: number, w: number }}
     */
    column(n) {
      const x = safeArea.x + n * (columnWidth + gutter)
      return { x, w: columnWidth }
    },
  }
}
