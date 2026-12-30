# Validate Binary Search Tree

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | tree, depth-first-search, binary-search-tree, binary-tree |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/validate-binary-search-tree/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given the `root` of a binary tree, return `true` if it is a valid binary search tree.

In a valid tree, for every node:

- all values in the left subtree are **less than** the value of the node
- all values in the right subtree are **greater than** the value of the node
- both subtrees are valid binary search trees

## Examples

Example 1:
Input: root = [2,1,3]
Output: true

Example 2:
Input: root = [5,1,4,null,null,3,6]
Output: false
Explanation: The right child of 5 is 4, which is smaller.

## Constraints

- The number of nodes in the tree is in the range [1, 10^4].
- -2^31 <= Node.val <= 2^31 - 1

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

1. It is not enough to compare each node with its children. Which nodes further up limit its value?
2. Pass a lower and an upper limit down the tree, and narrow them at each step.
3. Node values can be the smallest or largest 32-bit integer, so use a wider type or null pointers for the limits. Alternatively, check that an inorder traversal is strictly increasing.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
