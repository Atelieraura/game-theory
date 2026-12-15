import { Store } from "./Store";

export type Route = { name: "library" } | { name: "read"; key: string };

/** Hash router: works on GitHub Pages under any base path with no server rewrites. */
export class Router extends Store<Route> {
  constructor() {
    super(Router.parse(location.hash));
    addEventListener("hashchange", () => this.set(Router.parse(location.hash)));
  }

  static parse(hash: string): Route {
    const m = /^#\/read\/(.+)$/.exec(hash);
    return m ? { name: "read", key: Router.keyFromPath(decodeURIComponent(m[1])) } : { name: "library" };
  }
  /** "prisoners-dilemma/2" ↔ "prisoners-dilemma:2" (colon is awkward in URLs) */
  static keyFromPath(p: string) { return p.replace("/", ":"); }
  static pathFromKey(k: string) { return k.replace(":", "/"); }
  static href(route: Route) { return route.name === "read" ? `#/read/${Router.pathFromKey(route.key)}` : "#/"; }

  push(route: Route) { location.hash = Router.href(route); }
  /** Update the URL without growing history (used while paging). */
  replace(route: Route) {
    history.replaceState(null, "", Router.href(route));
  }
}
