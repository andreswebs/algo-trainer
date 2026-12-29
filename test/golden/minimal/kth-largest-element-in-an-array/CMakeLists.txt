cmake_minimum_required(VERSION 3.20)
project(kth-largest-element-in-an-array LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(kth-largest-element-in-an-array solution.cpp)
target_compile_definitions(kth-largest-element-in-an-array PRIVATE LC_LOCAL)
target_compile_options(kth-largest-element-in-an-array PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(kth-largest-element-in-an-array PRIVATE
    -fsanitize=address,undefined
)
