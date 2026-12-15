import { useEffect } from "react";
import { useStore } from "../lib/Store";
import { Library } from "../ui/Library";
import { Reader } from "../ui/Reader";
import { router } from "./services";

export function App() {
  const route = useStore(router);
  useEffect(() => { if (route.name === "library") window.scrollTo(0, 0); }, [route.name]);
  return route.name === "read" ? <Reader initialKey={route.key} /> : <Library />;
}
