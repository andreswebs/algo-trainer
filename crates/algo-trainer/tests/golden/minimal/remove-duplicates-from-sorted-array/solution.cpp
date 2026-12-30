// Remove Duplicates from Sorted Array — https://leetcode.com/problems/remove-duplicates-from-sorted-array/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    int removeDuplicates(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_in_place(&Solution::removeDuplicates, argc, argv);
}
#endif
