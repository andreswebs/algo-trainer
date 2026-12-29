cmake_minimum_required(VERSION 3.20)
project(two-sum-ii-input-array-is-sorted LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(two-sum-ii-input-array-is-sorted solution.cpp)
target_compile_definitions(two-sum-ii-input-array-is-sorted PRIVATE LC_LOCAL)
target_compile_options(two-sum-ii-input-array-is-sorted PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(two-sum-ii-input-array-is-sorted PRIVATE
    -fsanitize=address,undefined
)
