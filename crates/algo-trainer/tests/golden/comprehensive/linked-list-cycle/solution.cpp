/*
 * Linked List Cycle
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * linked-list, two-pointers, fast-slow-pointers, hash-table
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - The number of the nodes in the list is in the range [0, 10^4].
- -10^5 <= Node.val <= 10^5
- pos is -1 or a valid index in the linked-list.
 *
 * ## Problem
 * Given `head`, the first node of a linked list, return `true` if the list has a cycle and `false` otherwise.

A list has a cycle if you can come back to a node by following `next` again and again. In the examples, `pos` is the index of the node that the last node links back to, or `-1` for no cycle. Your method does **not** receive `pos`.

**Follow-up:** Can you do it with constant extra memory?
 *
 * See: https://leetcode.com/problems/linked-list-cycle/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/linked-list-cycle input.txt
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
    bool hasCycle(ListNode *head) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_as<lc::CyclicList>(&Solution::hasCycle, argc, argv);
}
#endif
