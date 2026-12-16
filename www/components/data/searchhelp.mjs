let elementName = "searchhelp-component"

import api from "../../system/api.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host([placement="overlay"]) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    span{
      position: relative;
      left: -20px;
      cursor: help;
    }
    :host([placement="overlay"]) span {
      position: static;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: 1px solid var(--border-subtle);
      border-radius: 50%;
      color: var(--text-secondary);
      background: var(--surface);
      font-size: .75rem;
      font-weight: 700;
      line-height: 1;
    }
    :host([placement="overlay"]) span:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 2px;
    }
  </style>
  <span id="searchhelp">?</span>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    if (this.getAttribute("placement") === "overlay") {
      const help = this.shadowRoot.getElementById("searchhelp");
      help.tabIndex = 0;
      help.setAttribute("role", "img");
      help.setAttribute("aria-label", "Search syntax help");
    }

    let path = this.getAttribute("path");
    if(path){
      api.get(path).then(tokens => {
        this.shadowRoot.getElementById("searchhelp").setAttribute("title", tokens.map(t => `${t.keywords[0]||"<none>"}: ${t.title}\n`).join("")||`Search help is not yet available for type ${type}`)
      })
    }
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}