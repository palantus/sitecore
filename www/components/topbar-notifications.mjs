
import { onMessage } from "../system/message.mjs";
import { on, off, fire } from "../system/events.mjs"
import { isSignedIn } from "../system/user.mjs";
import { ready, state } from "../system/core.mjs"
import api from "../system/api.mjs";
import Toast from "../components/toast.mjs"

let elementName = "topbar-notifications-component"
const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host{
      display: block;
      width: 36px;
      height: 36px;
      flex: 0 0 36px;
    }
    .icon-button{
      appearance: none;
      position: relative;
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      padding: 0;
      border: 1px solid rgba(255,255,255,.1);
      border-radius: 10px;
      background: rgba(255,255,255,.055);
      cursor: pointer;
      transition: background 140ms ease, border-color 140ms ease;
    }
    .icon-button:hover{
      border-color: rgba(255,255,255,.2);
      background: rgba(255,255,255,.1);
    }
    .icon-button:focus-visible{outline:2px solid var(--accent-color-light);outline-offset:2px;}
    .icon-button::after{
      content:attr(data-tooltip);
      position: absolute;
      top: calc(100% + 7px);
      right: 0;
      z-index: 20;
      padding: 5px 8px;
      border: 1px solid var(--border-subtle);
      border-radius: 6px;
      color: var(--text-primary);
      background: var(--surface-raised);
      box-shadow: 0 5px 16px rgba(0,0,0,.28);
      font-size: 12px;
      line-height: 1.2;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-2px);
      transition: opacity 120ms ease, transform 120ms ease, visibility 120ms ease;
    }
    .icon-button:hover,.icon-button:focus-visible{z-index:10;}
    .icon-button:hover::after,.icon-button:focus-visible::after{
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
    .icon-button svg{
      display: block;
      width: 20px;
      height: 20px;
      overflow: visible;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
      color: var(--text-primary);
    }
    .icon-button.has-notifications svg{
      color: var(--accent-color, #d83a43);
      animation: notification-pulse 1.8s ease-in-out infinite;
    }
    .icon-button.has-notifications .bell-body{
      fill: var(--accent-color, #d83a43);
    }
    @keyframes notification-pulse{
      0%,100%{transform:scale(1);filter:drop-shadow(0 0 0 rgba(216,58,67,0));}
      50%{transform:scale(1.1);filter:drop-shadow(0 0 4px rgba(216,58,67,.62));}
    }
    @media (prefers-reduced-motion: reduce){
      .icon-button.has-notifications svg{animation:none;}
    }

    #container{
      position: relative;
      display: block;
      width: 36px;
      height: 36px;
    }
  </style>
  <span id="container">
    <button class="icon-button" id="notifications-toggle" type="button" aria-label="0 notifications" data-tooltip="0 notifications">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path class="bell-body" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"></path>
        <path class="bell-clapper" d="M10 21h4"></path>
      </svg>
    </button>
  </span>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.refreshCounters = this.refreshCounters.bind(this)

    this.setAttribute("page", "notifications");
  }

  connectedCallback() {
    on("changed-page", elementName, this.refreshCounters)
    on("logged-in", elementName, this.refreshCounters)
    on("logged-out", elementName, this.refreshCounters)
    onMessage("notification-new", elementName, ({id, message, details}) => {
      this.refreshCounters();
      new Audio("/libs/notification-sound.mp3").play();

      new Toast({
        text: details?.title ? `${details.title}: ${message}` : message
      })
    })
    onMessage("notification-dismissed", elementName, this.refreshCounters)
  }

  async refreshCounters() {
    await ready;
    if(!isSignedIn()) {
      this.updateNotificationCount(0);
      return;
    }
    setTimeout(async () => {
      let counters = await api.get(`user/counters?page=${state().path}`, {cache: true, maxAge: 100})
      if (!counters) return;
      this.updateNotificationCount(counters.notifications)
    }, 100)
  }

  updateNotificationCount(value) {
    let count = Math.max(0, Number(value) || 0);
    let label = `${count} notification${count === 1 ? "" : "s"}`;
    let button = this.shadowRoot.getElementById("notifications-toggle");
    button.setAttribute("aria-label", label);
    button.dataset.tooltip = label;
    button.classList.toggle("has-notifications", count > 0);
  }
}

window.customElements.define(elementName, Element);
export { Element, elementName as name }