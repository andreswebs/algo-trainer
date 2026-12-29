// Linked List Cycle — https://leetcode.com/problems/linked-list-cycle/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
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
