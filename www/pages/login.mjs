import { alertDialog, showDialog } from "../components/dialog.mjs";
import api from "../system/api.mjs";
import {goto, state, apiURL, siteTitle, ready, getApiConfig, mods, stylesheets} from "../system/core.mjs"
import { refreshStatus } from "../system/user.mjs";
import Toast from "../components/toast.mjs"

const elementName = 'login-page'

const template = document.createElement('template');
template.innerHTML = `
    <style>
      #container{
        width: min(100% - 48px, 600px);
        margin: 24px;
        padding: 0;
      }
      h1 { margin-bottom: 10px; }
      #container > div { color: var(--text-secondary); }
      #loginms-btn{
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        min-height: 38px;
        padding: 8px 12px;
        color: #f3f5f6;
        background: #1b2023;
        border-color: rgba(255,255,255,.14);
        cursor:pointer;
      }
      #loginms-btn:hover { background: #242a2e; }
      .ms-mark {
        display: grid;
        grid-template-columns: repeat(2, 7px);
        grid-template-rows: repeat(2, 7px);
        gap: 2px;
      }
      .ms-mark span:nth-child(1) { background: #f25022; }
      .ms-mark span:nth-child(2) { background: #7fba00; }
      .ms-mark span:nth-child(3) { background: #00a4ef; }
      .ms-mark span:nth-child(4) { background: #ffb900; }
      #flex{
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(245px, 1fr));
        align-items: start;
        gap: 32px;
        margin-top: 20px;
      }
      #flex > div{ min-width: 0; }
      #flex > div > h3 { margin-bottom: 14px; font-size: 15px; text-decoration: none; }
      #mssignin{display: none;}
      #userpass input{
        display: block;
        width: 100%;
        margin-bottom: 10px;
      }
      #userpass button {
        margin: 0 8px 0 0;
        padding: 8px 11px;
        white-space: nowrap;
      }
      #login-btn { background: var(--accent-color); border-color: var(--accent-color); }
      #reset-pw-btn { background: transparent; }
      .hidden{display: none;}
      @media (max-width: 640px){
        #container{
          width: calc(100% - 24px);
          margin: 12px;
          padding: 0;
        }
        #flex{ grid-template-columns: 1fr; gap: 12px; }
      }
      @media (max-width: 420px){
        #userpass button{ padding: 8px 9px; font-size: 13px; }
      }
    </style>
    <div id="container">

        <h1>Sign in to <span id="sitetitle"></span></h1>

        <div>You can sign in using the provided choice(s) below.</div>
        <br>

        <div id="flex">
          <div id="mssignin">
            <h3>Microsoft:</h3>
            <button type="button" class="styled" id="loginms-btn" aria-label="Sign in using a Microsoft account"><span class="ms-mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span><span>Continue with Microsoft</span></button>
          </div>
          <div id="userpass">
            <h3>Username / password:</h3>
            <form>
              <input id="username" name="username" placeholder="Username">
              <input type="password" name="password" placeholder="Password" id="password">
              <button class="styled" id="login-btn">Sign in</button>
              <button class="styled" id="reset-pw-btn">Reset password</button>
            </form>
          </div>
    </div>

    <dialog-component title="Reset password" id="reset-dialog">
      <div>
        Please enter your user id and your full name. These must match for the reset to work. 
      </div>
      <br>
      <field-component label="User id"><input id="reset-id"></input></field-component>
      <field-component label="Full name"><input id="reset-name"></input></field-component>
      <br>
      <div>
        This will result in a link being sent to you by e-mail. This link can be used to reset the password.<br>
        If you have any problems resetting a password, please contact the administrator/support. <br>
        Note that after a reset, there is a time period where you can't reset the password again yourself (to avoid spam).
      </div>
    </dialog-component>
`;

class IndexPage extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global]
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    
    this.login = this.login.bind(this);
    this.resetPassword = this.resetPassword.bind(this);
    
    this.shadowRoot.querySelector("#loginms-btn").addEventListener("click", () => {
      let redirect = state().query.redirect;
      let url = new URL(window.location)
      url.pathname = redirect || "/"
      url.searchParams.delete("redirect")
      window.location = `${apiURL()}/auth/login?redirect=${encodeURIComponent(url.toString())}`
    })

    this.shadowRoot.getElementById("login-btn").addEventListener("click", this.login)
    this.shadowRoot.getElementById("reset-pw-btn").addEventListener("click", this.resetPassword)
    /*
    this.shadowRoot.querySelectorAll("input").forEach(e => e.addEventListener("keydown", e => {
      if(e.keyCode == 13){
        this.login();
      }
    }))
    */

    this.shadowRoot.getElementById("username").value = localStorage.getItem("username") || ""
    this.shadowRoot.querySelector("form").addEventListener("submit", e => e.preventDefault());

    this.shadowRoot.getElementById("sitetitle").innerText = siteTitle()
    ready.then(() => {
      this.shadowRoot.getElementById("sitetitle").innerText = siteTitle()
      this.shadowRoot.getElementById("mssignin").style.display = getApiConfig().msSigninEnabled ? "block" : "none"
    })

    let loginComponents = getApiConfig().mods.map(m => m.files.filter(f => /\/login\-[a-zA-z0-9]+\.mjs/.test(f))).flat();

    for(let path of loginComponents){
      import(`..${path}`).then(i => {
        let div = document.createElement("div")
        div.innerHTML = `<${i.name}></${i.name}>`
        this.shadowRoot.getElementById("flex").appendChild(div)
      })
    }

    this.shadowRoot.getElementById("reset-pw-btn").classList.toggle("hidden", !mods().find(({id}) => id == "mail"))
  }

  async login(){
    let username = this.shadowRoot.getElementById("username").value;
    let password = this.shadowRoot.getElementById("password").value;
    let response = await api.post("auth/login", {username, password})
    if(response.success == true){
      api.setToken(response.token)
      await refreshStatus()
      let redirect = state().query.redirect || "/"
      goto(redirect)
    } else {
      alertDialog(`
        Wrong username/password combination. 
        If you continue seeing this error and you are sure that the combination is correct, your user might be deactivated.
        ${username.includes("@") ? `<br><br>This user is authenticated on the instance named "${username.split("@")[1]}", so make sure to use the password for that instance.`: ''}`)
    }
  }

  async resetPassword(){
    let dialog = this.shadowRoot.getElementById("reset-dialog")

    showDialog(dialog, {
      show: () => this.shadowRoot.getElementById("reset-id").focus(),
      ok: async (val) => {
        await api.post(`user/${val.id}/reset-password-mail`, val)
        new Toast({text: "Success! You should receive a new mail in a few moments with a link"})
      },
      validate: (val) => 
          !val.id ? "Please fill out id"
        : !val.name ? "Please fill out name"
        : true,
      values: () => {return {
        id: this.shadowRoot.getElementById("reset-id").value,
        name: this.shadowRoot.getElementById("reset-name").value,
      }},
      close: () => {
        this.shadowRoot.querySelectorAll("field-component input").forEach(e => e.value = '')
      }
    })
  }

  connectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').addEventListener('click', () => this.toggleInfo());
    if(this.shadowRoot.getElementById("username").value)
      this.shadowRoot.getElementById("password").focus()
    else
    this.shadowRoot.getElementById("username").focus()
  }

  disconnectedCallback() {
    //this.shadowRoot.querySelector('#toggle-info').removeEventListener();
  }
}

window.customElements.define(elementName, IndexPage);

export {IndexPage as Element, elementName as name}