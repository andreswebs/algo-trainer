/*
 * Merge Two Sorted Lists
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * linked-list, recursion
 *
 * ## Companies
 * Amazon, Microsoft, Apple, Facebook
 *
 * ## Constraints
 * - The number of nodes in both lists is in the range [0, 50].
- -100 <= Node.val <= 100
- Both list1 and list2 are sorted in non-decreasing order.
 *
 * ## Problem
 * You are given the heads of two sorted linked lists `list1` and `list2`.

Merge the two lists into one **sorted** list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.
 *
 * See: https://leetcode.com/problems/merge-two-sorted-lists/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/merge-two-sorted-lists input.txt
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
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::mergeTwoLists, argc, argv);
}
#endif
