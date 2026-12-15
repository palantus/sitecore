import { stylesheets } from "../system/core.mjs"

let elementName = "action-bar-item"
const template = document.createElement('template');
template.innerHTML = `
    <style>
      :host{
        display: inline-flex;
      }
      span.item{
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 32px;
        margin: 0;
        padding: 5px 10px;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm);
        color: var(--text-secondary);
        background: rgba(255, 255, 255, .035);
        cursor: pointer;
        transition: color .15s ease, background-color .15s ease, border-color .15s ease;
      }
      span.item:hover{
        color: var(--text-primary);
        background: rgba(255, 255, 255, .075);
        border-color: rgba(255, 255, 255, .16);
      }

      span.container{
        user-select: none;
      }
      span.container.disabled{
        pointer-events: none;
        opacity: .5;
      }
    </style>
    <span class="container">
      <span class="item">
        <slot/>
      </span>
    </span>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global]
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    //this.shadowRoot.querySelector('h3').innerText = this.getAttribute('name');
    //this.shadowRoot.querySelector('img').src = this.getAttribute('avatar');
  }

  connectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').addEventListener('click', () => this.toggleInfo());
  }

  disconnectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').removeEventListener();
  }

  static get observedAttributes() {
    return ["disabled"];
  }  

  attributeChangedCallback(name, oldValue, newValue) {
    switch(name){
      case "disabled":
        this.shadowRoot.querySelector("span.container").classList.toggle("disabled", this.hasAttribute("disabled"));
        break;
    }
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}