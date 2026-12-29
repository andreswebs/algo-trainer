cmake_minimum_required(VERSION 3.20)
project(maximum-size-subarray-sum-equals-k LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(maximum-size-subarray-sum-equals-k solution.cpp)
target_compile_definitions(maximum-size-subarray-sum-equals-k PRIVATE LC_LOCAL)
target_compile_options(maximum-size-subarray-sum-equals-k PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(maximum-size-subarray-sum-equals-k PRIVATE
    -fsanitize=address,undefined
)
