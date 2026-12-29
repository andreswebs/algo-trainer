cmake_minimum_required(VERSION 3.20)
project(minimum-size-subarray-sum LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(minimum-size-subarray-sum solution.cpp)
target_compile_definitions(minimum-size-subarray-sum PRIVATE LC_LOCAL)
target_compile_options(minimum-size-subarray-sum PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(minimum-size-subarray-sum PRIVATE
    -fsanitize=address,undefined
)
