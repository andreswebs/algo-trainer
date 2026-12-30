//! Where the program keeps its own files.

use std::path::{Component, Path, PathBuf};

use super::env::EnvVars;

const APP_NAME: &str = "algo-trainer";

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Paths {
    pub config_file: PathBuf,
    /// Problems that the user added.
    pub custom_problems_dir: PathBuf,
}

/// The XDG directories, on every platform. A given config file wins over the default one.
pub fn resolve_paths(env: &EnvVars, config_override: Option<&Path>) -> Paths {
    let home = Path::new(env.get("HOME").unwrap_or("/tmp"));
    let app_dir = |name: &str, fallback: &str| {
        let base = env
            .get(name)
            .map_or_else(|| home.join(fallback), PathBuf::from);
        normalize(&base.join(APP_NAME))
    };
    Paths {
        config_file: config_override.map_or_else(
            || app_dir("XDG_CONFIG_HOME", ".config").join("config.json"),
            Path::to_path_buf,
        ),
        custom_problems_dir: app_dir("XDG_DATA_HOME", ".local/share").join("problems"),
    }
}

/// Removes `.`, `..` and double slashes without a look at the disk, as Node's `path.normalize` does.
pub fn normalize(path: &Path) -> PathBuf {
    let mut normal = PathBuf::new();
    for component in path.components() {
        match component {
            Component::CurDir => {}
            Component::ParentDir => match normal.components().next_back() {
                Some(Component::Normal(_)) => {
                    normal.pop();
                }
                Some(Component::RootDir | Component::Prefix(_)) => {}
                Some(Component::ParentDir | Component::CurDir) | None => normal.push(".."),
            },
            Component::Normal(_) | Component::RootDir | Component::Prefix(_) => {
                normal.push(component);
            }
        }
    }
    if normal.as_os_str().is_empty() {
        PathBuf::from(".")
    } else {
        normal
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_xdg_variables_win_over_the_home_directory() {
        let env = EnvVars::from_iter([("HOME", "/h"), ("XDG_CONFIG_HOME", "/c//x/..")]);
        let paths = resolve_paths(&env, None);
        assert_eq!(paths.config_file, Path::new("/c/algo-trainer/config.json"));
        assert_eq!(
            paths.custom_problems_dir,
            Path::new("/h/.local/share/algo-trainer/problems")
        );

        let env = EnvVars::from_iter([("HOME", "/h"), ("XDG_CONFIG_HOME", "")]);
        let paths = resolve_paths(&env, None);
        assert_eq!(
            paths.config_file,
            Path::new("/h/.config/algo-trainer/config.json")
        );
    }

    #[test]
    fn a_given_config_file_is_used_as_it_is() {
        let paths = resolve_paths(&EnvVars::default(), Some(Path::new("flag.json")));
        assert_eq!(paths.config_file, Path::new("flag.json"));
        assert_eq!(
            paths.custom_problems_dir,
            Path::new("/tmp/.local/share/algo-trainer/problems")
        );
    }

    #[test]
    fn normalizing_resolves_dots() {
        // From `path.normalize` of Bun 1.5.0, without its trailing slash
        for (path, expected) in [
            ("/a/./b//c/../d/", "/a/b/d"),
            ("/../a", "/a"),
            ("../a/..", ".."),
            ("a/../..", ".."),
            ("a/..", "."),
            ("", "."),
        ] {
            assert_eq!(normalize(Path::new(path)), Path::new(expected), "{path}");
        }
    }
}
