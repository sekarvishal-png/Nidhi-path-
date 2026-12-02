const componentLoader = {
  async load(name) {
    const target = document.querySelector(`[data-component="${name}"]`);
    if (!target) return;

    const response = await fetch(`components/${name}.html`);
    if (!response.ok) throw new Error(`Could not load ${name} component`);
    target.outerHTML = await response.text();
  },

  async loadAll(names) {
    await Promise.all(names.map(name => this.load(name)));
    window.dispatchEvent(new CustomEvent("componentsLoaded"));
  }
};

window.componentLoader = componentLoader;

window.addEventListener("DOMContentLoaded", () => {
  componentLoader.loadAll([
    "header", "hero", "problem", "how", "check", "trust",
    "impact", "sources", "banks", "footer"
  ]).catch(error => console.error(error));
});
