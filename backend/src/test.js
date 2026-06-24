const assert = require("assert");
const { processData } = require("./processor");

const identity = {
  fullName: "John Doe",
  dobDDMMYYYY: "17091999",
  emailId: "john.doe@college.edu",
  collegeRollNumber: "21CS1001",
};

const result = processData([
  "A->B", "A->C", "B->D", "C->E", "E->F",
  "X->Y", "Y->Z", "Z->X",
  "P->Q", "Q->R",
  "G->H", "G->H", "G->I",
  "hello", "1->2", "A->"
], identity);

assert.strictEqual(result.user_id, "johndoe_17091999");
assert.deepStrictEqual(result.invalid_entries, ["hello", "1->2", "A->"]);
assert.deepStrictEqual(result.duplicate_edges, ["G->H"]);
assert.deepStrictEqual(result.summary, {
  total_trees: 3,
  total_cycles: 1,
  largest_tree_root: "A",
});

const roots = result.hierarchies.map((h) => h.root);
assert.deepStrictEqual(roots, ["A", "X", "P", "G"]);
assert.strictEqual(result.hierarchies[0].depth, 4);
assert.strictEqual(result.hierarchies[1].has_cycle, true);
assert.deepStrictEqual(result.hierarchies[1].tree, {});

const multiParent = processData(["A->D", "B->D", "B->E"], identity);
const dUnderA = JSON.stringify(multiParent.hierarchies).includes('"A":{"D":{}}');
assert.strictEqual(dUnderA, true);

console.log("All tests passed ✅");
