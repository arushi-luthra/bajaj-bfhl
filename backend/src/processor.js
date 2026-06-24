function formatUserId(fullName, dobDDMMYYYY) {
  const normalizedName = String(fullName || "fullname")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  const normalizedDob = String(dobDDMMYYYY || "ddmmyyyy").replace(/[^0-9]/g, "");
  return `${normalizedName}_${normalizedDob}`;
}

function validateAndNormalizeEntry(rawEntry) {
  const entry = String(rawEntry ?? "").trim();
  const isNodeFormat = /^[A-Z]->[A-Z]$/.test(entry);

  if (!isNodeFormat) {
    return { isValid: false, entry };
  }

  const [parent, child] = entry.split("->");
  if (parent === child) {
    return { isValid: false, entry };
  }

  return { isValid: true, entry, parent, child };
}

function buildChildrenObject(node, childrenByParent) {
  const childMap = {};
  const children = childrenByParent.get(node) || [];

  for (const child of children) {
    childMap[child] = buildChildrenObject(child, childrenByParent);
  }

  return childMap;
}

function buildNestedTree(root, childrenByParent) {
  return { [root]: buildChildrenObject(root, childrenByParent) };
}

function calculateDepth(root, childrenByParent) {
  const children = childrenByParent.get(root) || [];

  if (children.length === 0) {
    return 1;
  }

  return 1 + Math.max(...children.map((child) => calculateDepth(child, childrenByParent)));
}

function hasDirectedCycle(nodes, childrenByParent) {
  const WHITE = 0;
  const GRAY = 1;
  const BLACK = 2;
  const color = new Map();

  for (const node of nodes) {
    color.set(node, WHITE);
  }

  function dfs(node) {
    color.set(node, GRAY);

    for (const child of childrenByParent.get(node) || []) {
      const childColor = color.get(child) ?? WHITE;

      if (childColor === GRAY) {
        return true;
      }

      if (childColor === WHITE && dfs(child)) {
        return true;
      }
    }

    color.set(node, BLACK);
    return false;
  }

  for (const node of nodes) {
    if ((color.get(node) ?? WHITE) === WHITE && dfs(node)) {
      return true;
    }
  }

  return false;
}

function getWeaklyConnectedComponents(nodesInOrder, keptEdges) {
  const adjacency = new Map();

  for (const node of nodesInOrder) {
    adjacency.set(node, new Set());
  }

  for (const { parent, child } of keptEdges) {
    adjacency.get(parent).add(child);
    adjacency.get(child).add(parent);
  }

  const visited = new Set();
  const components = [];

  for (const node of nodesInOrder) {
    if (visited.has(node)) continue;

    const stack = [node];
    const componentNodes = [];
    visited.add(node);

    while (stack.length > 0) {
      const current = stack.pop();
      componentNodes.push(current);

      for (const neighbor of adjacency.get(current) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      }
    }

    components.push(componentNodes);
  }

  return components;
}

function processData(inputData, identity) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const duplicateEdgeSet = new Set();
  const seenEdges = new Set();
  const uniqueValidEdges = [];

  for (const rawEntry of inputData) {
    const normalized = validateAndNormalizeEntry(rawEntry);

    if (!normalized.isValid) {
      invalidEntries.push(normalized.entry);
      continue;
    }

    if (seenEdges.has(normalized.entry)) {
      if (!duplicateEdgeSet.has(normalized.entry)) {
        duplicateEdgeSet.add(normalized.entry);
        duplicateEdges.push(normalized.entry);
      }
      continue;
    }

    seenEdges.add(normalized.entry);
    uniqueValidEdges.push({
      parent: normalized.parent,
      child: normalized.child,
      edge: normalized.entry,
    });
  }

  // Diamond / multi-parent rule: first encountered parent for each child wins.
  const chosenParentByChild = new Map();
  const keptEdges = [];
  const nodesInOrder = [];
  const nodeSeen = new Set();

  function rememberNode(node) {
    if (!nodeSeen.has(node)) {
      nodeSeen.add(node);
      nodesInOrder.push(node);
    }
  }

  for (const edge of uniqueValidEdges) {
    rememberNode(edge.parent);
    rememberNode(edge.child);

    if (chosenParentByChild.has(edge.child)) {
      continue;
    }

    chosenParentByChild.set(edge.child, edge.parent);
    keptEdges.push(edge);
  }

  const childrenByParent = new Map();
  const allChildren = new Set();

  for (const node of nodesInOrder) {
    childrenByParent.set(node, []);
  }

  for (const { parent, child } of keptEdges) {
    childrenByParent.get(parent).push(child);
    allChildren.add(child);
  }

  const components = getWeaklyConnectedComponents(nodesInOrder, keptEdges);
  const hierarchies = [];

  for (const componentNodes of components) {
    const componentSet = new Set(componentNodes);
    const componentRoots = componentNodes.filter((node) => !allChildren.has(node));
    const root = componentRoots.length > 0
      ? componentRoots.slice().sort()[0]
      : componentNodes.slice().sort()[0];

    const cyclic = hasDirectedCycle(componentSet, childrenByParent);

    if (cyclic) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });
      continue;
    }

    hierarchies.push({
      root,
      tree: buildNestedTree(root, childrenByParent),
      depth: calculateDepth(root, childrenByParent),
    });
  }

  const nonCyclicHierarchies = hierarchies.filter((h) => !h.has_cycle);
  const cyclicHierarchies = hierarchies.filter((h) => h.has_cycle);

  let largestTreeRoot = "";
  if (nonCyclicHierarchies.length > 0) {
    const largest = nonCyclicHierarchies.reduce((best, current) => {
      if (!best) return current;
      if (current.depth > best.depth) return current;
      if (current.depth === best.depth && current.root < best.root) return current;
      return best;
    }, null);
    largestTreeRoot = largest.root;
  }

  return {
    user_id: formatUserId(identity.fullName, identity.dobDDMMYYYY),
    email_id: identity.emailId,
    college_roll_number: identity.collegeRollNumber,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: nonCyclicHierarchies.length,
      total_cycles: cyclicHierarchies.length,
      largest_tree_root: largestTreeRoot,
    },
  };
}

module.exports = {
  processData,
  validateAndNormalizeEntry,
  formatUserId,
};
