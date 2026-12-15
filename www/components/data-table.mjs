import {ready, stylesheets} from "../system/core.mjs"

const elementName = "data-table"

class Element extends HTMLElement {
  connectedCallback() {
    this.adoptTableStyles()
  }

  async adoptTableStyles() {
    await ready

    const root = this.getRootNode()
    const tableStyles = stylesheets.tables
    if (!tableStyles || !root.adoptedStyleSheets) return
    if (root.adoptedStyleSheets.includes(tableStyles)) return

    root.adoptedStyleSheets = [...root.adoptedStyleSheets, tableStyles]
  }
}

window.customElements.define(elementName, Element)
export {Element, elementName as name}
