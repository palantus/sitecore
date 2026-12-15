const elementName = 'error-404'
import {setPageTitle} from "../system/core.mjs"

const template = document.createElement('template');
template.innerHTML = `
    <style>
    </style>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    setPageTitle("404: Unknown page")
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  connectedCallback() {
  }

  disconnectedCallback() {
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}