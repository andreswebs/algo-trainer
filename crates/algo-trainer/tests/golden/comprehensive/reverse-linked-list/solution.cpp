/*
 * Reverse Linked List
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * linked-list, recursion
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - The number of nodes in the list is the range [0, 5000].
- -5000 <= Node.val <= 5000
 *
 * ## Problem
 * Given `head`, the first node of a singly linked list, reverse the list and return its new first node.

**Follow-up:** Can you write both an iterative and a recursive version?
 *
 * See: https://leetcode.com/problems/reverse-linked-list/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/reverse-linked-list input.txt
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
    ListNode* reverseList(ListNode* head) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::reverseList, argc, argv);
}
#endif
