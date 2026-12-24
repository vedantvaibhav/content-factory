// Draws a .dc.html wireframe in a plain browser: fills {{values}}, sc-for, sc-if and dc-import.
(() => {
  document.write("<style>x-dc{display:none}</style>");

  window.DCLogic = class {
    constructor(props) {
      this.props = props;
      this.state = {};
    }
    setState(change) {
      Object.assign(this.state, change);
      this.redraw();
    }
  };

  const parts = {};
  const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const look = (scope, path) => {
    const key = path.replace(/^\s*{{|}}\s*$/g, "").trim();
    if (key === "true" || key === "false") return key === "true";
    return key.split(".").reduce((o, k) => o?.[k], scope);
  };
  const fill = (text, scope) =>
    /^{{[^}]+}}$/.test(text) ? look(scope, text) : text.replace(/{{([^}]+)}}/g, (_, k) => look(scope, k) ?? "");

  async function load(name, doc) {
    if (parts[name]) return;
    parts[name] = {};
    doc ??= new DOMParser().parseFromString(await (await fetch(`/${name}.dc.html`)).text(), "text/html");
    const root = doc.querySelector("x-dc");
    const code = doc.querySelector("[data-dc-script]");
    root.querySelector("helmet")?.remove();
    parts[name] = { root, Logic: new Function(code.textContent + "\nreturn Component;")() };
    await Promise.all([...root.querySelectorAll("dc-import")].map((el) => load(el.getAttribute("name"))));
  }

  function draw(node, scope) {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(fill(node.data, scope) ?? "");
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const children = (into, inner) => {
      for (const child of node.childNodes) into.append(draw(child, inner));
      return into;
    };
    const tag = node.localName;
    if (tag === "sc-if") return look(scope, node.getAttribute("value")) ? children(new DocumentFragment(), scope) : "";
    if (tag === "sc-for") {
      const list = new DocumentFragment();
      look(scope, node.getAttribute("list")).forEach((item, $index) =>
        children(list, { ...scope, [node.getAttribute("as")]: item, $index }));
      return list;
    }
    if (tag === "dc-import") {
      const props = {};
      for (const { name, value } of node.attributes) if (name !== "name") props[camel(name)] = fill(value, scope);
      return mount(node.getAttribute("name"), document.createElement("div"), props);
    }
    const el = node.cloneNode(false);
    for (const { name, value } of [...el.attributes]) {
      if (!value.includes("{{")) continue;
      const result = fill(value, scope);
      if (typeof result === "function") {
        el.removeAttribute(name);
        if (name === "ref") result(el);
        else el.addEventListener(name.slice(2), result);
      } else el.setAttribute(name, result);
    }
    return children(el, scope);
  }

  function mount(name, host, props) {
    const { root, Logic } = parts[name];
    const logic = new Logic(props);
    logic.props = props;
    logic.redraw = () => {
      // Redrawing replaces the clicked button, so give keyboard focus back to the one with the same label.
      const same = (el) => (other) => other.localName === el.localName && other.textContent === el.textContent;
      const controls = () => [...host.querySelectorAll("a,button")];
      const old = host.contains(document.activeElement) ? document.activeElement : null;
      const place = old ? controls().filter(same(old)).indexOf(old) : -1;
      const values = logic.renderVals();
      host.replaceChildren(...[...root.childNodes].map((node) => draw(node, values)));
      if (place >= 0) controls().filter(same(old))[place]?.focus();
    };
    logic.redraw();
    setTimeout(() => logic.componentDidMount?.());
    return host;
  }

  addEventListener("DOMContentLoaded", async () => {
    const preview = JSON.parse(document.querySelector("[data-dc-script]").dataset.props || "{}").$preview;
    const head = document.querySelector("x-dc helmet");
    if (head) document.head.append(...head.childNodes);
    await load("$page", document);
    const host = document.createElement("div");
    document.body.replaceChildren(host);
    mount("$page", host, {});
    // The sitemap boards are drawn wider than most screens, so shrink them to fit.
    if (preview?.width > 1500) {
      const fit = () => (host.style.cssText = `width:${preview.width}px;zoom:${Math.min(1, innerWidth / preview.width)}`);
      fit();
      addEventListener("resize", fit);
    }
  });
})();
