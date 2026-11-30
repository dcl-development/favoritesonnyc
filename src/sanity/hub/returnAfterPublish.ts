import { useEffect, useRef } from "react";
import { useWorkspace, type DocumentActionComponent } from "sanity";
import { useRouter } from "sanity/router";
import { hubReturn } from "./returnTo";

const cache = new WeakMap<DocumentActionComponent, DocumentActionComponent>();

/**
 * Wraps the Publish button: once a publish lands, go back to the hub page he came from.
 * Does nothing if he didn't come from the hub (e.g. Jake working in All content).
 */
export function returnAfterPublish(publish: DocumentActionComponent): DocumentActionComponent {
  // Same wrapper every time, so the button isn't remounted (and its state lost) on each render.
  const cached = cache.get(publish);
  if (cached) return cached;
  const Wrapped: DocumentActionComponent = (props) => {
    const description = publish(props);
    const router = useRouter();
    const { basePath } = useWorkspace();
    const pressed = useRef(false);
    const revision = props.published?._rev;
    const before = useRef(revision);

    // The published copy gets a new revision once the publish has gone through.
    useEffect(() => {
      if (!pressed.current || revision === before.current) return;
      pressed.current = false;
      const back = hubReturn(basePath);
      if (back) router.navigateUrl({ path: back.path });
    }, [revision, basePath, router]);

    if (!description) return description;
    return {
      ...description,
      onHandle: () => {
        pressed.current = true;
        before.current = revision;
        description.onHandle?.();
      },
    };
  };
  Wrapped.action = publish.action;
  Wrapped.displayName = "PublishAndReturn";
  cache.set(publish, Wrapped);
  return Wrapped;
}
