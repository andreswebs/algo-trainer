cmake_minimum_required(VERSION 3.20)
project(house-robber LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(house-robber solution.cpp)
target_compile_definitions(house-robber PRIVATE LC_LOCAL)
target_compile_options(house-robber PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(house-robber PRIVATE
    -fsanitize=address,undefined
)
