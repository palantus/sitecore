let elementName = "richtext-component"

import "../libs/easymde.min.js"

const template = document.createElement('template');
template.innerHTML = `
  <link rel="stylesheet" href="/libs/easymde.min.css">
  <link rel="stylesheet" href="/libs/font-awesome.min.css">
  <style>
    :host {
      display: block;
      min-width: 0;
      color: var(--text-primary);
      color-scheme: dark;
    }
    #container { min-width: 0; }

    .editor-toolbar {
      background: var(--surface);
      color: var(--text-secondary);
      border-color: var(--border-subtle);
      border-radius: var(--radius-md) var(--radius-md) 0 0;
      opacity: 1;
    }
    .editor-toolbar button, .editor-toolbar .easymde-dropdown {
      color: var(--text-secondary);
      background: transparent;
      border-color: transparent;
    }
    .editor-toolbar button.active, .editor-toolbar button:hover,
    .editor-toolbar .easymde-dropdown:hover {
      color: var(--text-primary);
      background: var(--surface-hover);
      border-color: var(--border-subtle);
    }
    .editor-toolbar i.separator {
      border-left-color: var(--border-subtle);
      border-right-color: var(--border-subtle);
    }
    .editor-toolbar.fullscreen {
      background: var(--surface);
      border-color: var(--border-subtle);
    }
    .editor-toolbar.fullscreen::before {
      background: linear-gradient(to right, var(--surface), transparent);
    }
    .editor-toolbar.fullscreen::after {
      background: linear-gradient(to right, transparent, var(--surface));
    }

    .EasyMDEContainer .CodeMirror, .CodeMirror {
      color: var(--text-primary);
      background: var(--surface);
      border-color: var(--border-subtle);
      border-radius: 0 0 var(--radius-md) var(--radius-md);
    }
    .EasyMDEContainer .CodeMirror-fullscreen {
      color: var(--text-primary);
      background: var(--surface);
      border-color: var(--border-subtle);
    }
    .CodeMirror-gutter-filler, .CodeMirror-scrollbar-filler, .CodeMirror-gutters {
      background-color: var(--surface-raised);
    }
    .CodeMirror-gutters { border-right-color: var(--border-subtle); }
    .CodeMirror-linenumber, .CodeMirror-guttermarker, .CodeMirror-guttermarker-subtle {
      color: var(--text-secondary);
    }
    .CodeMirror-cursor { border-left-color: var(--text-primary); }
    .CodeMirror div.CodeMirror-secondarycursor, .CodeMirror-ruler {
      border-color: var(--contrast-color-muted);
    }
    .CodeMirror-activeline-background { background: var(--dark-back-hover); }
    .CodeMirror-selected, .CodeMirror-focused .CodeMirror-selected,
    .CodeMirror-line::selection, .CodeMirror-line > span::selection,
    .CodeMirror-line > span > span::selection,
    .CodeMirror-line::-moz-selection, .CodeMirror-line > span::-moz-selection,
    .CodeMirror-line > span > span::-moz-selection {
      background: var(--accent-back);
    }
    .cm-s-easymde .cm-string { color: #b7dca8; }
    .cm-s-easymde .cm-link, .cm-s-easymde .cm-url { color: var(--link); }
    .cm-s-easymde .cm-quote { color: var(--text-secondary); }

    .editor-preview, .editor-preview-full, .editor-preview-side {
      color: var(--text-primary);
      background: var(--surface);
      border-color: var(--border-subtle);
    }
    .editor-preview a, .editor-preview a:visited { color: var(--link); }
    .editor-preview a:hover { color: var(--link-hover, var(--link)); }
    .editor-preview blockquote {
      margin: 10px 0;
      padding: 8px 12px;
      border-left: 3px solid var(--accent-color);
      background: var(--accent-back);
      color: var(--text-secondary);
    }
    .editor-preview hr { border: 0; border-top: 1px solid var(--border-subtle); }
    .editor-preview pre {
      color: var(--text-primary);
      background: var(--surface-raised);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
    }
    .editor-preview table td, .editor-preview table th {
      border-color: var(--border-subtle);
    }
    .editor-statusbar { color: var(--text-secondary); }
  </style>

  <div id="container">
    <textarea id="editor"></textarea>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    let toolbar = []

    if(!this.hasAttribute("nosave")){
      toolbar.push({
        name: "save",
        action: () => this.dispatchEvent(new CustomEvent("save", {detail: {text: this.simplemde.value()}, bubbles: true, cancelable: false})),
        className: "fa fa-save",
        title: "Save",
      })
    }
    if(this.hasAttribute("submit")){
      toolbar.push({
        name: "submit",
        action: () => this.dispatchEvent(new CustomEvent("submit", {detail: {text: this.simplemde.value()}, bubbles: true, cancelable: false})),
        className: "fa fa-paper-plane",
        title: "Submit",
      })
    }
    if(!this.hasAttribute("noclose")){
      toolbar.push({
        name: "close",
        action: () => this.dispatchEvent(new CustomEvent("close", {detail: {text: this.simplemde.value()}, bubbles: true, cancelable: false})),
        className: "fa fa-close",
        title: "Close",
      })
    }

    if(toolbar.length > 0){
      toolbar.push("|")
    }

    this.simplemde = new EasyMDE({
      element: this.shadowRoot.getElementById("editor"),
      spellChecker: false,
      //showIcons: ["code", "table"]
      toolbar: [
        ...toolbar,
        "bold", "italic", "heading", "|", "code", "quote", "unordered-list", "ordered-list", "|", "link", "image", "table", "|", "preview", "side-by-side", "fullscreen"
      ]
    });
  }

  focus(){
    this.simplemde.codemirror.focus()
  }

  value(newValue = null){
    if(typeof newValue === "string"){
      this.simplemde.value(newValue)
    }
    return this.simplemde.value()
  }

  connectedCallback() {
  }

  disconnectedCallback() {
  }
}

window.customElements.define(elementName, Element);
export { Element, elementName as name }