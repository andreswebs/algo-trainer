/*
 * Validate Binary Search Tree
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * tree, depth-first-search, binary-search-tree, binary-tree
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - The number of nodes in the tree is in the range [1, 10^4].
- -2^31 <= Node.val <= 2^31 - 1
 *
 * ## Problem
 * Given the `root` of a binary tree, return `true` if it is a valid binary search tree.

In a valid tree, for every node:

- all values in the left subtree are **less than** the value of the node
- all values in the right subtree are **greater than** the value of the node
- both subtrees are valid binary search trees
 *
 * See: https://leetcode.com/problems/validate-binary-search-tree/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/validate-binary-search-tree input.txt
 *
 * The Solution class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    /*
     * ## Approach
     * TODO: Describe your approach in detail
     *
     * ## Algorithm
     * 1. TODO: Step 1
     * 2. TODO: Step 2
     *
     * ## Complexity Analysis
     * - Time:  O(?) — TODO: explain
     * - Space: O(?) — TODO: explain
     */
    bool isValidBST(TreeNode* root) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::isValidBST, argc, argv);
}
#endif
