//! Practice algorithmic problem solving from the command line.

pub mod cli;
pub mod config;
pub mod context;
pub mod embedded;
pub mod error;
pub mod notice;
pub mod problem;
pub mod text;

#[cfg(test)]
mod testing;

pub const VERSION: &str = env!("CARGO_PKG_VERSION");
