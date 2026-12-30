// Merge k Sorted Lists — https://leetcode.com/problems/merge-k-sorted-lists/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::mergeKLists, argc, argv);
}
#endif
