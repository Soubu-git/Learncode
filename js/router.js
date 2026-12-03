export class Router {
  constructor(onRoute) { this.onRoute = onRoute; this.routes = new Map(); }
  add(path, handler) { this.routes.set(path,handler); }
  start() {
    window.addEventListener("hashchange", () => this.resolve());
    this.resolve();
  }
  resolve() {
    const hash = location.hash.slice(1) || "/home";
    const [path, queryString=""] = hash.split("?");
    const params = new URLSearchParams(queryString);
    const handler = this.routes.get(path);
    this.onRoute(hash, handler ? handler(params) : this.routes.get("/404")?.());
  }
}
