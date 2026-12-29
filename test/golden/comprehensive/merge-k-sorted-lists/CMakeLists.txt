cmake_minimum_required(VERSION 3.20)
project(merge-k-sorted-lists LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(merge-k-sorted-lists solution.cpp)
target_compile_definitions(merge-k-sorted-lists PRIVATE LC_LOCAL)
target_compile_options(merge-k-sorted-lists PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(merge-k-sorted-lists PRIVATE
    -fsanitize=address,undefined
)
