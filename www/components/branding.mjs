const elementName = 'branding-component'

import {goto, siteTitle, ready} from "../system/core.mjs"
import {fire} from "../system/events.mjs"
const template = document.createElement('template');
template.innerHTML = `
    <style>
        h2{
            display: flex;
            align-items: center;
            gap: 12px;
            width: 100%;
            padding: 0;
            cursor: pointer;
            margin: 0;
            font-family: inherit;
            font-size: var(--shell-title-size, 18px);
            font-weight: var(--shell-title-weight, 600);
            line-height: 1.2;
            letter-spacing: var(--shell-title-tracking, -0.02em);
            user-select: none;
        }
        #toggle{
          display: inline-grid;
          place-items: center;
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          margin: 0;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 9px;
          color: #f3f5f6;
          background: rgba(255,255,255,.045);
          font-size: 17px;
          transition: background 140ms ease, border-color 140ms ease;
        }
        #toggle:hover{
          border-color: rgba(255,255,255,.2);
          background: rgba(255,255,255,.09);
        }
        #text{
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
    </style>

    <h2><span id="toggle">☰</span><span id="text"></span></h2>
`;

class IndexPage extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    //this.shadowRoot.querySelector('h3').innerText = this.getAttribute('name');
    //this.shadowRoot.querySelector('img').src = this.getAttribute('avatar');
    
    this.shadowRoot.getElementById("text").addEventListener("click", () => goto("/"))
    this.shadowRoot.getElementById("text").innerText = siteTitle()
    this.shadowRoot.getElementById("toggle").addEventListener("click", () => fire("toggle-menu", "branding"))

    ready.then(() => {
      this.shadowRoot.getElementById("text").innerText = siteTitle()
    })
  }

  connectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').addEventListener('click', () => this.toggleInfo());
  }

  disconnectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').removeEventListener();
  }
}

window.customElements.define(elementName, IndexPage);

export {IndexPage as Element, elementName as name}