cmake_minimum_required(VERSION 3.20)
project(trapping-rain-water LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(trapping-rain-water solution.cpp)
target_compile_definitions(trapping-rain-water PRIVATE LC_LOCAL)
target_compile_options(trapping-rain-water PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(trapping-rain-water PRIVATE
    -fsanitize=address,undefined
)
