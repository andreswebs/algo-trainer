cmake_minimum_required(VERSION 3.20)
project(minimum-window-substring LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(minimum-window-substring solution.cpp)
target_compile_definitions(minimum-window-substring PRIVATE LC_LOCAL)
target_compile_options(minimum-window-substring PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(minimum-window-substring PRIVATE
    -fsanitize=address,undefined
)
