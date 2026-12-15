let elementName = "topbar-component"

import { on, off } from "../system/events.mjs"
import {getApiConfig, getPageTitle, ready} from "../system/core.mjs"
import "../components/topbar-user.mjs"
import "../components/topbar-notifications.mjs"
import { toggleInRightbar } from "../pages/rightbar/rightbar.mjs"
import Toast from "../components/toast.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>        
    #log{
      margin-top: 2px;
      text-align: right;
      font-size: 120%;
      width: auto;
      flex: 0 1 auto;
      opacity: 1;
      transition: opacity 200ms;
      pointer-events: none;
    }
    #page-title{
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      color: var(--text-primary);
      font-family: inherit;
      font-size: var(--shell-title-size, 18px);
      font-weight: var(--shell-title-weight, 600);
      line-height: 1.2;
      letter-spacing: var(--shell-title-tracking, -0.02em);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    #log[level="info"]{
      color: #eee;
    }
    #log[level="error"]{
      color: #f00;
    }
    #log.hidden{
      opacity: 0;
    }
    #container{
      box-sizing: border-box;
      height: 60px;
      min-height: 60px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 0 20px;
      border-bottom: 1px solid rgba(255,255,255,.07);
    }
    .topbar-action,
    topbar-notifications-component,
    topbar-user-component{
      box-sizing: border-box;
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      flex: 0 0 36px;
    }
  </style>

  <div id="container">
    <span id="page-title" aria-live="polite"></span>
    <span id="log" class="hidden"></span>
    <topbar-notifications-component class="beforetarget"></topbar-notifications-component>
    <topbar-user-component></topbar-user-component>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.clearCurLogItem = this.clearCurLogItem.bind(this);
    this.updatePageTitle = this.updatePageTitle.bind(this);

    this.shadowRoot.getElementById("container").addEventListener("click", e => {
      toggleInRightbar(e.target.getAttribute("page"))
    })

    ready.then(async () => {
      let components = getApiConfig().mods.map(m => m.files.filter(f => /\/topbar\-[a-zA-z0-9]+\.mjs/.test(f))).flat()
        .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
      let beforeTarget = this.shadowRoot.querySelector(".beforetarget")
      // Promise.all keeps the sorted module order even if imports finish out of order.
      let loadedComponents = await Promise.all(components.map(path => import(`..${path}`)));
      for(let component of loadedComponents){
        let div = document.createElement("div")
        div.className = "topbar-action"
        div.innerHTML = `<${component.name}></${component.name}>`
        this.shadowRoot.getElementById("container").insertBefore(div, beforeTarget)
      }
    })
  }

  connectedCallback() {
    on("changed-page", "topbar", this.updatePageTitle)
    on("page-title-changed", "topbar", this.updatePageTitle)
    ready.then(this.updatePageTitle)

    on("log", "topbar", (message) => {
      /*
      clearTimeout(this.logTimeout)
      this.shadowRoot.getElementById("log").classList.remove("hidden")
      let msg = typeof message === "object" ? message : { level: "info", message }
      msg.level = msg.level || "info"
      this.shadowRoot.getElementById("log").setAttribute("level", msg.level == "error" ? "error" : "info")
      this.shadowRoot.getElementById("log").innerText = msg.message
      this.logTimeout = setTimeout(this.clearCurLogItem, 5000)
      */
      new Toast({
        text: typeof message === "object" ? message.message : message
      })
    })
  }

  clearCurLogItem() {
    this.shadowRoot.getElementById("log").classList.add("hidden")
  }

  updatePageTitle() {
    this.shadowRoot.getElementById("page-title").textContent = getPageTitle()
  }

  disconnectedCallback() {
    off("log", "topbar")
    off("changed-page", "topbar")
    off("page-title-changed", "topbar")
  }
}


window.customElements.define(elementName, Element);
export { Element, elementName as name }