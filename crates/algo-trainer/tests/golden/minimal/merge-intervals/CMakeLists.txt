cmake_minimum_required(VERSION 3.20)
project(merge-intervals LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(merge-intervals solution.cpp)
target_compile_definitions(merge-intervals PRIVATE LC_LOCAL)
target_compile_options(merge-intervals PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(merge-intervals PRIVATE
    -fsanitize=address,undefined
)
