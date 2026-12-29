# Validate Binary Search Tree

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
