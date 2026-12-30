# Clone Graph

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | hash-table, depth-first-search, breadth-first-search, graph |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/clone-graph/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given a reference to a node of a connected, undirected graph, return a **deep copy** of the graph. Each `Node` has an integer `val` and a list `neighbors`.

In the examples, the graph is an adjacency list: the first list holds the neighbors of the node with the value 1, and so on. You always receive the node with the value 1, and must return its copy. The copy must not share any node with the original.

## Examples

Example 1:
Input: adjList = [[2,4],[1,3],[2,4],[1,3]]
Output: [[2,4],[1,3],[2,4],[1,3]]
Explanation: Node 1 is linked to 2 and 4, node 2 to 1 and 3, node 3 to 2 and 4, and node 4 to 1 and 3.

Example 2:
Input: adjList = [[]]
Output: [[]]
Explanation: A single node without neighbors.

Example 3:
Input: adjList = []
Output: []
Explanation: An empty graph.

## Constraints

- The number of nodes in the graph is in the range [0, 100].
- 1 <= Node.val <= 100
- Node.val is unique for each node.
- There are no repeated edges and no self-loops in the graph.
- The Graph is connected and all nodes can be visited starting from the given node.

## Solution Approach

### Initial Thoughts

<!-- What's your first impression of the problem? What patterns do you recognize? -->

### Approach 1: [Name]

**Idea:** TODO

**Algorithm:**
1. TODO
2. TODO
3. TODO

**Complexity:**
- Time: O(?)
- Space: O(?)

### Approach 2: [Alternative] (Optional)

**Idea:** TODO

**Trade-offs compared to Approach 1:**
- Pros: TODO
- Cons: TODO

## Implementation Notes

<!-- Any implementation details, gotchas, or learnings -->

## Hints Used

1. A graph can have cycles. How do you know that a node has been copied already?
2. Keep a hash map from each original node to its copy, and walk the graph with depth-first or breadth-first search.
3. Put the copy into the map **before** you go on to its neighbors. Otherwise a cycle leads to endless recursion.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
