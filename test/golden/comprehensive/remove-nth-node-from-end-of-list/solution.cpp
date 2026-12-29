/*
 * Remove Nth Node From End of List
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * linked-list, two-pointers
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - The number of nodes in the list is sz.
- 1 <= sz <= 30
- 0 <= Node.val <= 100
- 1 <= n <= sz
 *
 * ## Problem
 * Given `head`, the first node of a linked list, remove the `n`-th node counted from the **end** of the list and return the first node of the result.

**Follow-up:** Can you do it in one pass?
 *
 * See: https://leetcode.com/problems/remove-nth-node-from-end-of-list/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/remove-nth-node-from-end-of-list input.txt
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
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::removeNthFromEnd, argc, argv);
}
#endif
