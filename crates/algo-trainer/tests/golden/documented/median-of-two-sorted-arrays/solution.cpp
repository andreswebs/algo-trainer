/*
 * Median of Two Sorted Arrays (hard)
 * Tags: array, binary-search, divide-and-conquer
 * See: https://leetcode.com/problems/median-of-two-sorted-arrays/
 * Date: 2026-01-01
 *
 * The Solution class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/median-of-two-sorted-arrays input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
     */
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::findMedianSortedArrays, argc, argv);
}
#endif
