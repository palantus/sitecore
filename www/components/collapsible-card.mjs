import { stylesheets } from "../system/core.mjs"

let elementName = "collapsible-card"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      color: var(--text-primary);
    }

    #container {
      overflow: hidden;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-md);
      background: rgba(21, 25, 28, .82);
      box-shadow: 0 8px 22px var(--shadow-on-back);
      backdrop-filter: blur(12px);
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }

    #container:hover {
      border-color: rgba(255, 255, 255, .16);
      box-shadow: 0 10px 26px rgba(0, 0, 0, .24);
    }

    .collapsible {
      display: flex;
      align-items: center;
      gap: 11px;
      min-height: 50px;
      box-sizing: border-box;
      width: 100%;
      padding: 13px 16px;
      border: 0;
      border-radius: 0;
      color: var(--text-primary);
      background: transparent;
      cursor: pointer;
      text-align: left;
      font: inherit;
      font-size: .96rem;
      font-weight: 600;
      transition: background 150ms ease;
    }

    .collapsible:hover {
      background: var(--surface-hover);
    }

    .collapsible:focus-visible {
      position: relative;
      z-index: 1;
      outline: 2px solid var(--accent-color-light);
      outline-offset: -3px;
    }

    .chevron {
      display: grid;
      flex: 0 0 16px;
      place-items: center;
      color: var(--text-secondary);
      transition: color 160ms ease, transform 180ms ease;
      transform: rotate(-90deg);
    }

    .chevron svg {
      display: block;
      width: 14px;
      height: 14px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .collapsible[aria-expanded="true"] {
      background: linear-gradient(90deg, var(--accent-back-light), transparent 65%);
    }

    .collapsible[aria-expanded="true"] .chevron {
      color: var(--accent-color-light);
      transform: rotate(0deg);
    }

    .content {
      max-height: 0;
      overflow: hidden;
      border-top: 1px solid transparent;
      background: rgba(8, 10, 12, .24);
      transition: max-height 200ms ease, border-color 160ms ease;
    }

    .collapsible[aria-expanded="true"] + .content {
      border-top-color: var(--border-subtle);
    }
  </style>

  <div id="container">
    <button id="button" class="collapsible" type="button" aria-expanded="false" aria-controls="content">
      <span class="chevron" aria-hidden="true">
        <svg viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"></path></svg>
      </span>
      <span class="title"><slot name="title"></slot></span>
    </button>
    <div id="content" class="content" role="region" aria-labelledby="button" aria-hidden="true" inert>
      <slot></slot>
    </div>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global]
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.button = this.shadowRoot.getElementById("button")
    this.content = this.shadowRoot.getElementById("content")
    this.expansionVersion = 0

    this.button.addEventListener("click", () => {
      this.setExpanded(this.button.getAttribute("aria-expanded") !== "true")
    })

    this.setExpanded(this.hasAttribute("open"), false)
  }

  setExpanded(expanded, animate = true) {
    const version = ++this.expansionVersion
    this.button.setAttribute("aria-expanded", String(expanded))
    this.content.setAttribute("aria-hidden", String(!expanded))
    this.content.inert = !expanded

    if (!animate) {
      this.content.style.maxHeight = expanded ? "none" : "0px"
      return
    }

    if (expanded) {
      const height = this.content.scrollHeight
      this.content.style.maxHeight = `${height}px`
      if (height === 0) {
        this.content.style.maxHeight = "none"
        return
      }
      this.content.addEventListener("transitionend", event => {
        if (event.propertyName === "max-height" && version === this.expansionVersion && expanded) {
          this.content.style.maxHeight = "none"
        }
      }, { once: true })
    } else {
      this.content.style.maxHeight = `${this.content.scrollHeight}px`
      requestAnimationFrame(() => {
        if (version === this.expansionVersion && this.button.getAttribute("aria-expanded") === "false") {
          this.content.style.maxHeight = "0px"
        }
      })
    }
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}