let elementName = "topbar-user-component"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host{
      display: block;
      width: 36px;
      height: 36px;
      flex: 0 0 36px;
    }
    #container{
      display: block;
      width: 36px;
      height: 36px;
    }
    #user-toggle{
      position: relative;
      display: grid;
      place-items: center;
      cursor: pointer;
      width: 36px;
      height: 36px;
      padding: 7px;
      box-sizing: border-box;
      border: 1px solid rgba(255,255,255,.1);
      border-radius: 10px;
      background: rgba(255,255,255,.055);
      color: #f3f5f6;
      transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    #user-toggle:hover{
      border-color: rgba(255,255,255,.2);
      background: rgba(255,255,255,.1);
    }
    #user-toggle:focus-visible{outline:2px solid var(--accent-color-light);outline-offset:2px;}
    #user-toggle::after{
      content:attr(data-tooltip);
      position:absolute;
      top:calc(100% + 7px);
      right:0;
      z-index:20;
      padding:5px 8px;
      border:1px solid var(--border-subtle);
      border-radius:6px;
      color:var(--text-primary);
      background:var(--surface-raised);
      box-shadow:0 5px 16px rgba(0,0,0,.28);
      font-size:12px;
      line-height:1.2;
      white-space:nowrap;
      pointer-events:none;
      opacity:0;
      visibility:hidden;
      transform:translateY(-2px);
      transition:opacity 120ms ease, transform 120ms ease, visibility 120ms ease;
    }
    #user-toggle:hover,#user-toggle:focus-visible{z-index:10;}
    #user-toggle:hover::after,#user-toggle:focus-visible::after{
      opacity:1;
      visibility:visible;
      transform:translateY(0);
    }
    svg{
      display: block;
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.7;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    @media (prefers-reduced-motion: reduce){
      #user-toggle::after{transition:none;}
    }
  </style>
  <span id="container">
    <button id="user-toggle" type="button" aria-label="Open your profile" data-tooltip="Open your profile">
      <svg viewBox="2 2 20 20" aria-hidden="true">
        <circle cx="12" cy="8" r="4"></circle>
        <path d="M3.5 21c.7-4 4-6.5 8.5-6.5s7.8 2.5 8.5 6.5"></path>
      </svg>
    </button>
  </span>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.setAttribute("page", "user");
  }
}


window.customElements.define(elementName, Element);
export { Element, elementName as name }