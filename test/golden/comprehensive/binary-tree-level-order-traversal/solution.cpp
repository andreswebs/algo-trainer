/*
 * Binary Tree Level Order Traversal
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * tree, breadth-first-search, binary-tree
 *
 * ## Companies
 * Amazon, Microsoft, Facebook, Apple, Bloomberg
 *
 * ## Constraints
 * - The number of nodes in the tree is in the range [0, 2000].
- -1000 <= Node.val <= 1000
 *
 * ## Problem
 * Given the `root` of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).
 *
 * See: https://leetcode.com/problems/binary-tree-level-order-traversal/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/binary-tree-level-order-traversal input.txt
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
    vector<vector<int>> levelOrder(TreeNode* root) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::levelOrder, argc, argv);
}
#endif
