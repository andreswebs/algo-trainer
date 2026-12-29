// Kth Largest Element in an Array — https://leetcode.com/problems/kth-largest-element-in-an-array/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::findKthLargest, argc, argv);
}
#endif
