let elementName = "dialog-component"

import { stylesheets } from "../system/core.mjs"
import "../components/field-edit.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host{
      z-index: 1000;
    }
    #container{
      position: relative;
      left: 0px;
      right: 0px;
      width: 100%;
      height: 100%;
      background: rgba(5, 7, 9, 0.56);
      backdrop-filter: blur(4px);
      z-index: 15;
      overflow: hidden;
    }
    #dialog{
      position: absolute;
      right: 0px;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr) auto auto;
      width: min(440px, 100%);
      height: 100%;
      background: linear-gradient(155deg, rgba(29, 34, 38, .98), rgba(16, 19, 21, .98));
      border: 1px solid rgba(255, 255, 255, .1);
      border-radius: 15px 0 0 15px;
      box-shadow: -18px 0 52px rgba(0, 0, 0, .48);
      padding: 24px 22px 22px;
      overflow: hidden;
      transform: translateX(20px);
      transition: transform 200ms ease;
    }
    #dialog::before{
      content: "";
      top: 0;
      left: 0;
      position: absolute;
      z-index: 1;
      height: 2px;
      width: 100%;
      background: linear-gradient(90deg, var(--accent-color), rgba(216, 58, 67, 0));
      pointer-events: none;
    }
    #buttons{
      text-align: right;
      grid-row: 4;
      display: flex;
      justify-content: flex-end;
      gap: 9px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid var(--border-subtle);
    }
    #title{
      margin: 0 0 18px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-primary);
      font-size: 20px;
      font-weight: 600;
      line-height: 1.25;
      letter-spacing: -0.02em;
      user-select: none;
    }
    #slot-container{
      grid-row: 2;
      min-height: 0;
      overflow-y: auto;
      color: var(--text-secondary);
      line-height: 1.55;
    }
    #validateResult{
      grid-row: 3;
      margin-top: 14px;
      padding: 10px 12px;
      border: 1px solid rgba(216, 58, 67, .35);
      border-radius: var(--radius-sm);
      color: #ff9a9f;
      background: rgba(216, 58, 67, .1);
    }
    #ok{
      border-color: var(--accent-color);
      color: #fff;
      background: var(--accent-color);
    }
    #ok:hover:not([disabled]){
      border-color: #e8535c;
      background: #e8535c;
    }
    #cancel{
      background: rgba(255, 255, 255, .04);
    }
    :host, :host(dialog-component:not(.open)){
      pointer-events: none;
    }
    :host(dialog-component.open){
      pointer-events: inherit;
    }
    :host #container{
      opacity: 0;
    }
    :host(dialog-component.open) #container{
      transition: opacity 200ms;
      opacity: 1;
    }
    :host(dialog-component:not(.open)) #container{
      opacity: 0;
      transition: opacity 200ms;
    }
    
    :host(dialog-component.open) #dialog{
      transform: translateX(0);
    }
    @media (max-width: 520px){
      #dialog{
        width: 100%;
        padding: 20px 18px 18px;
        border-radius: 0;
      }
    }
    @media (prefers-reduced-motion: reduce){
      #container, #dialog{ transition-duration: .01ms !important; }
    }
    .hidden{display: none;}
  </style>
  <div id="container">
    <div id="dialog">
      <h1 id="title"></h1>
      <div id="slot-container">
        <slot></slot>
      </div>
      <div id="validateResult" class="hidden"></div>
      <div id="buttons">
        <button class="styled" id="ok">Ok</button>
        <button class="styled" id="cancel">Cancel</button>
      </div>
    </div>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global]
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    //this.shadowRoot.querySelector('h3').innerText = this.getAttribute('name');
    //this.shadowRoot.querySelector('img').src = this.getAttribute('avatar');
    
    this.ok = this.ok.bind(this);
    this.cancel = this.cancel.bind(this);
    this.keydown = this.keydown.bind(this);
    this.containerClicked = this.containerClicked.bind(this);

    this.style.width = "100%";
    this.style.height = "100%";
    this.style.position = "fixed";
    this.style.left = "0px";
    this.style.top = "0px";

    this.shadowRoot.getElementById("title").innerText = this.getAttribute("label") || this.getAttribute("title") || "Dialog"
  }

  connectedCallback() {
    this.shadowRoot.getElementById('ok').addEventListener('click', this.ok);
    this.shadowRoot.getElementById('cancel').addEventListener('click', this.cancel);
    this.shadowRoot.getElementById("container").addEventListener("keydown", this.keydown)
    this.shadowRoot.getElementById("container").addEventListener("click", this.containerClicked)

    if(this.hasAttribute("no-cancel"))
      this.shadowRoot.getElementById('cancel').style.display = "none"
  }

  ok(e){
    //this.style.display = "none";
    this.dispatchEvent(new CustomEvent("ok-clicked", {bubbles: false, cancelable: false, detail: e}));
  }

  cancel(){
    //this.style.display = "none";
    this.dispatchEvent(new CustomEvent("cancel-clicked", {bubbles: false, cancelable: false}));
  }

  keydown(evt){
    switch(evt.keyCode){
      case 27: //esc
        this.shadowRoot.getElementById("cancel").click();
        break;

      case 13: //enter
        let target = evt.target || evt.srcElement || evt.originalTarget;
        if(target?.tagName != "TEXTAREA" || target?.hasAttribute("dialog-no-enter"))
          this.shadowRoot.getElementById("ok").click();
        break;
    }
  }

  containerClicked(event){
    if(event.target.id == "container"){ // Clicked on modal transparant area
      this.shadowRoot.getElementById("cancel").click();
    }
  }

  disconnectedCallback() {
    this.shadowRoot.getElementById('ok').removeEventListener('click', this.ok);
    this.shadowRoot.getElementById('cancel').removeEventListener('click', this.cancel);
    document.removeEventListener("keydown", this.keydown)
  }
  
  attributeChangedCallback(name, oldValue, newValue) {
    switch(name){
      case "validationerror":
        this.shadowRoot.getElementById("validateResult").innerHTML = newValue
        this.shadowRoot.getElementById("validateResult").classList.toggle("hidden", !!!newValue)
        break;

      case "title":
        this.shadowRoot.getElementById("title").innerText = newValue || "Dialog"
        break;
      
      case "label":
        this.shadowRoot.getElementById("title").innerText = newValue || "Dialog"
        break;
    }
  }

  static get observedAttributes() {
    return ["validationerror", "title", "label"];
  }  
}

export function showDialog(dialog, {ok, cancel, show, validate, values, close, title, data} = {}){
  dialog.classList.add("open");
  dialog.shadowRoot.getElementById('ok').toggleAttribute("disabled", false)
  if(title) dialog.shadowRoot.getElementById("title").innerText = title
  dialog.data = data || {}

  if(typeof show === "function"){
    try{
      show(dialog);
    } catch(err){
      console.log(err)
      dialog.setAttribute("validationerror", "Encountered an error showing the dialog. Contact admin.")
    }
  }

  let doClose = () => {
    dialog.classList.remove("open");
    dialog.removeEventListener("ok-clicked", okClicked)
    dialog.removeEventListener("cancel-clicked", okClicked)
    dialog.removeAttribute("validationerror")
    
    if(typeof close === "function"){
      try{
        close(typeof values === "function" ? values(dialog) : {}, dialog)
      } catch(err){
        console.log(err)
      }
    }
  }

  let okClicked = async e => {
    dialog.shadowRoot.getElementById('ok').toggleAttribute("disabled", true)
    let val = typeof values === "function" ? values(dialog) : {}

    if(typeof validate === "function"){
      dialog.removeAttribute("validationerror")

      try {
        let validateResult = await validate(val)

        if(validateResult === false){
          dialog.setAttribute("validationerror", "Invalid input")
          dialog.shadowRoot.getElementById('ok').toggleAttribute("disabled", false)
          return;
        }
        if(typeof validateResult === "string"){
          dialog.setAttribute("validationerror", validateResult)
          dialog.shadowRoot.getElementById('ok').toggleAttribute("disabled", false)
          return;
        }
      } catch(err){
        console.log(err)
        dialog.setAttribute("validationerror", err||"Some error occured. Expect that it didn't work.")
      }
    }
    if(typeof ok === "function"){
      try{
        await ok(val, e, dialog)
      } catch(err){
        dialog.setAttribute("validationerror", err||"Some error occured. Expect that it didn't work.")
        dialog.shadowRoot.getElementById('ok').toggleAttribute("disabled", false)
        return;
      }
    }
    doClose();
  }

  let cancelClicked = () => {
    let val = typeof values === "function" ? values(dialog) : {}
    if(typeof cancel === "function"){
      try{
        cancel(val)
      } catch(err){
        console.log(err)
      }
    }
    doClose();
  }

  dialog.addEventListener("ok-clicked", okClicked)
  dialog.addEventListener("cancel-clicked", cancelClicked)
}

export async function confirmDialog(text, {title = null} = {}){
  let container = document.createElement("div")
  container.innerHTML = `<dialog-component label="${title || "Confirm"}"><div>${text}</div></dialog-component>`
  document.getElementById("body-container").appendChild(container)
  let dialog = container.querySelector("dialog-component")
  return new Promise(resolve => {
    setTimeout(() => { //Animations needs the element to exist before it is changed again
      showDialog(dialog, {
        show: () => {
          dialog.shadowRoot.getElementById("ok").focus()
        },
        ok: async (val) => {
          resolve(true)
          setTimeout(() => container.remove(), 2000)
        },
        cancel: async (val) => {
          resolve(false)
          setTimeout(() => container.remove(), 2000)
        }
      })
    }, 0)
  })
}

export async function promptDialog(text, defValue, {selectValue = false, title = null, validate = undefined, type = "text", lookup = null, extendedResult = false} = {}){
  let container = document.createElement("div")
  container.innerHTML = `
    <dialog-component label="${title || "Prompt"}">
      <div>${text}: </div><field-edit style="margin-top: 5px; width: 350px"></field-edit></input>
    </dialog-component>`
  document.getElementById("body-container").appendChild(container)
  let dialog = container.querySelector("dialog-component")
  let inputElement = dialog.querySelector("field-edit")
  inputElement.setAttribute("type", type)
  if(lookup) inputElement.setAttribute("lookup", lookup)
  inputElement.setValue(defValue || "")
  return new Promise(resolve => {
    setTimeout(() => { //Animations needs the element to exist before it is changed again
      showDialog(dialog, {
        show: () => {
          inputElement.focus()
          if(selectValue) inputElement.select()
        },
        ok: async (val, event) => {
          resolve(extendedResult ? {
              value: inputElement.getValue(),
              event: event.detail
            } : inputElement.getValue())
          setTimeout(() => container.remove(), 2000)
        },
        cancel: async (val) => {
          resolve(null)
          setTimeout(() => container.remove(), 2000)
        },
        validate: () => {
          return typeof validate === "function" ? validate(inputElement.getValue()) : true
        }
      })
    }, 0)
  })
}

export async function alertDialog(text, {title = null} = {}){
  let container = document.createElement("div")
  container.innerHTML = `<dialog-component label="${title ||"Alert"}" no-cancel><div>${text}</div></dialog-component>`
  document.getElementById("body-container").appendChild(container)
  let dialog = container.querySelector("dialog-component")
  return new Promise(resolve => {
    setTimeout(() => { //Animations needs the element to exist before it is changed again
      showDialog(dialog, {
        show: () => {
          dialog.shadowRoot.getElementById("ok").focus()
        },
        ok: async (val) => {
          resolve(true)
          setTimeout(() => container.remove(), 2000)
        },
        cancel: async (val) => {
          resolve(false)
          setTimeout(() => container.remove(), 2000)
        }
      })
    }, 0)
  })
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}
