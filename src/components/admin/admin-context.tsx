"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { TreeNode } from "@/app/admin/actions";

type AdminContextValue = {
  nodes: TreeNode[];
  childrenOf: (parentId: string | null) => TreeNode[];
  ancestorsOf: (id: string) => TreeNode[];
  isDescendant: (id: string, maybeAncestor: string) => boolean;
  addNode: (node: TreeNode) => void;
  updateNode: (id: string, patch: Partial<TreeNode>) => void;
  removeNode: (id: string) => void;
  moveNode: (id: string, parentId: string | null, index: number) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin precisa estar dentro de <AdminProvider>");
  return ctx;
}

export function AdminProvider({ initialNodes, children }: { initialNodes: TreeNode[]; children: React.ReactNode }) {
  const [nodes, setNodes] = useState(initialNodes);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const childrenOf = useCallback(
    (parentId: string | null) => nodes.filter((n) => n.parent_id === parentId).sort((a, b) => a.position - b.position),
    [nodes],
  );

  const ancestorsOf = useCallback(
    (id: string) => {
      const byId = new Map(nodes.map((n) => [n.id, n]));
      const chain: TreeNode[] = [];
      let cursor = byId.get(id)?.parent_id ?? null;
      while (cursor && byId.has(cursor)) {
        const node = byId.get(cursor)!;
        chain.unshift(node);
        cursor = node.parent_id;
      }
      return chain;
    },
    [nodes],
  );

  const isDescendant = useCallback(
    (id: string, maybeAncestor: string) => ancestorsOf(id).some((n) => n.id === maybeAncestor),
    [ancestorsOf],
  );

  const addNode = useCallback((node: TreeNode) => setNodes((prev) => [...prev, node]), []);

  const updateNode = useCallback(
    (id: string, patch: Partial<TreeNode>) => setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n))),
    [],
  );

  const removeNode = useCallback(
    (id: string) =>
      setNodes((prev) => {
        const doomed = new Set([id]);
        let grew = true;
        while (grew) {
          grew = false;
          for (const n of prev)
            if (n.parent_id && doomed.has(n.parent_id) && !doomed.has(n.id)) {
              doomed.add(n.id);
              grew = true;
            }
        }
        return prev.filter((n) => !doomed.has(n.id));
      }),
    [],
  );

  // Espelha a lógica de movePage no servidor para atualizar a UI na hora.
  const moveNode = useCallback(
    (id: string, parentId: string | null, index: number) =>
      setNodes((prev) => {
        const siblings = prev
          .filter((n) => n.parent_id === parentId && n.id !== id)
          .sort((a, b) => a.position - b.position)
          .map((n) => n.id);
        siblings.splice(Math.max(0, Math.min(index, siblings.length)), 0, id);
        const positions = new Map(siblings.map((sid, i) => [sid, i]));
        return prev.map((n) =>
          positions.has(n.id)
            ? { ...n, position: positions.get(n.id)!, parent_id: n.id === id ? parentId : n.parent_id }
            : n,
        );
      }),
    [],
  );

  const value = useMemo(
    () => ({
      nodes,
      childrenOf,
      ancestorsOf,
      isDescendant,
      addNode,
      updateNode,
      removeNode,
      moveNode,
      searchOpen,
      setSearchOpen,
      sidebarOpen,
      setSidebarOpen,
    }),
    [nodes, childrenOf, ancestorsOf, isDescendant, addNode, updateNode, removeNode, moveNode, searchOpen, sidebarOpen],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
