const elementName = 'sample-setup-page'
import {setPageTitle} from "../system/core.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    #container{
      padding: 10px;
    }
  </style>  

  <div id="container">
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    setPageTitle("Sample setup page")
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