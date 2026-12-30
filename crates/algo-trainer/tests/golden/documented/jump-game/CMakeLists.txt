cmake_minimum_required(VERSION 3.20)
project(jump-game LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(jump-game solution.cpp)
target_compile_definitions(jump-game PRIVATE LC_LOCAL)
target_compile_options(jump-game PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(jump-game PRIVATE
    -fsanitize=address,undefined
)
