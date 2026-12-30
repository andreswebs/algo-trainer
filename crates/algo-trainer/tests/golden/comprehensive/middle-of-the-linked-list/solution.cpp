/*
 * Middle of the Linked List
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * linked-list, two-pointers, fast-slow-pointers
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - The number of nodes in the list is in the range [1, 100].
- 1 <= Node.val <= 100
 *
 * ## Problem
 * Given `head`, the first node of a singly linked list, return the middle node. If there are two middle nodes, return the **second** one.

The examples show the list from the returned node onward.
 *
 * See: https://leetcode.com/problems/middle-of-the-linked-list/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/middle-of-the-linked-list input.txt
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
    ListNode* middleNode(ListNode* head) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::middleNode, argc, argv);
}
#endif
