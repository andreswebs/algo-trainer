// Range Sum Query - Immutable — https://leetcode.com/problems/range-sum-query-immutable/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class NumArray {
public:
    NumArray(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int sumRange(int left, int right) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<NumArray(vector<int>& nums)>{}
        .method("sumRange", &NumArray::sumRange),
        argc, argv);
}
#endif
