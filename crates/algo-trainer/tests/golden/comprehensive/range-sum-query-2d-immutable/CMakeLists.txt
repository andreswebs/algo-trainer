cmake_minimum_required(VERSION 3.20)
project(range-sum-query-2d-immutable LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(range-sum-query-2d-immutable solution.cpp)
target_compile_definitions(range-sum-query-2d-immutable PRIVATE LC_LOCAL)
target_compile_options(range-sum-query-2d-immutable PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(range-sum-query-2d-immutable PRIVATE
    -fsanitize=address,undefined
)
