/**
 * Browser translators (Google Translate, Edge, Safari) replace text nodes that
 * React owns. React later calls removeChild/insertBefore on nodes that are no
 * longer where it left them and throws NotFoundError, blanking the app.
 * The page opts out of translation (translate="no"), but users can still force
 * it; this guard turns those impossible DOM operations into no-ops instead of
 * crashes (widely used workaround: facebook/react#11538).
 */
export function installTranslateGuard() {
  if (typeof Node !== "function" || !Node.prototype) return;
  const proto = Node.prototype as Node & { __translateGuard?: boolean };
  if (proto.__translateGuard) return;
  proto.__translateGuard = true;

  const originalRemoveChild = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      if (child.parentNode) child.parentNode.removeChild(child);
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return originalInsertBefore.call(this, newNode, null) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}
