let elementName = "action-bar"
const template = document.createElement('template');
template.innerHTML = `
    <style>
        :host{
            display: block;
            margin: 0 10px 12px;
        }
        .bar{
            box-sizing: border-box;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 6px;
            min-height: 46px;
            padding: 6px 8px;
            border: 1px solid var(--border-subtle);
            border-left: 3px solid var(--accent-color);
            border-radius: var(--radius-md);
            background-color: rgba(21, 25, 28, .82);
            box-shadow: 0 6px 18px rgba(0, 0, 0, .12);
        }
    </style>
    <div class="bar">
        <slot/>
    </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    //this.shadowRoot.querySelector('h3').innerText = this.getAttribute('name');
    //this.shadowRoot.querySelector('img').src = this.getAttribute('avatar');

    // Causes weird behaviour when scrolled down and closing a dialog (jumps down)
    /*
    this.style.position = "sticky"
    this.style.top = "0"
    this.style.zIndex = 5;
    */

    if(this.hasAttribute("less-transparency"))
      this.shadowRoot.querySelector(".bar").style.backgroundColor = "var(--dark-back-op)"
  }

  connectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').addEventListener('click', () => this.toggleInfo());
  }

  disconnectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').removeEventListener();
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}