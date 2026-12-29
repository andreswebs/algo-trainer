cmake_minimum_required(VERSION 3.20)
project(maximum-average-subarray-i LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(maximum-average-subarray-i solution.cpp)
target_compile_definitions(maximum-average-subarray-i PRIVATE LC_LOCAL)
target_compile_options(maximum-average-subarray-i PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(maximum-average-subarray-i PRIVATE
    -fsanitize=address,undefined
)
