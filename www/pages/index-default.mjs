const elementName = 'index-core-page'
import {setPageTitle} from "../system/core.mjs"

const template = document.createElement('template');
template.innerHTML = `
    <style>
      #container{
        padding: 10px;
      }
      figure {
        text-align: center;
        margin: 0 auto 1em;
      }
    
      img {
        width: 100%;
        max-width: 400px;
        margin: 0 0 1em 0;
      }
    
    </style>

    <figure>
      <img alt='Borat' src='/img/great-success.png'>
    </figure>
`;

class IndexPage extends HTMLElement {
  constructor() {
    super();

    setPageTitle("It's alive!")
    this.attachShadow({ mode: 'open' });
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
}

window.customElements.define(elementName, IndexPage);

export {IndexPage as Element, elementName as name}