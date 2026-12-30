cmake_minimum_required(VERSION 3.20)
project(median-of-two-sorted-arrays LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(median-of-two-sorted-arrays solution.cpp)
target_compile_definitions(median-of-two-sorted-arrays PRIVATE LC_LOCAL)
target_compile_options(median-of-two-sorted-arrays PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(median-of-two-sorted-arrays PRIVATE
    -fsanitize=address,undefined
)
