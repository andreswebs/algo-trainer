//! The settings of the user: the config file, and the environment on top of it.

pub mod env;
pub mod paths;

use std::fs;
use std::path::{Path, PathBuf};

use problem_model::LanguageId;
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use self::env::EnvOverrides;
use crate::VERSION;
use crate::error::{Code, Error, Result};
use crate::notice::Notice;
use crate::text::{js_json_pretty, js_string, utf16_len};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Verbosity {
    Quiet,
    Normal,
    Verbose,
}

impl Verbosity {
    pub const ALL: &'static [Verbosity] =
        &[Verbosity::Quiet, Verbosity::Normal, Verbosity::Verbose];

    pub fn name(self) -> &'static str {
        match self {
            Verbosity::Quiet => "quiet",
            Verbosity::Normal => "normal",
            Verbosity::Verbose => "verbose",
        }
    }

    pub fn parse(text: &str) -> Option<Verbosity> {
        Self::ALL
            .iter()
            .copied()
            .find(|verbosity| verbosity.name() == text)
    }
}

/// How much text the generated files hold.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TemplateStyle {
    Minimal,
    Documented,
    Comprehensive,
}

impl TemplateStyle {
    pub const ALL: &'static [TemplateStyle] = &[
        TemplateStyle::Minimal,
        TemplateStyle::Documented,
        TemplateStyle::Comprehensive,
    ];

    pub fn name(self) -> &'static str {
        match self {
            TemplateStyle::Minimal => "minimal",
            TemplateStyle::Documented => "documented",
            TemplateStyle::Comprehensive => "comprehensive",
        }
    }

    pub fn parse(text: &str) -> Option<TemplateStyle> {
        Self::ALL.iter().copied().find(|style| style.name() == text)
    }
}

/// The content of the config file. A key that the file lacks has its default value, and a key that
/// is not listed here is dropped.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct Config {
    pub language: LanguageId,
    /// Empty when not set.
    pub workspace: String,
    pub companies: Vec<String>,
    pub preferences: Preferences,
    pub version: String,
}

impl Default for Config {
    fn default() -> Config {
        Config {
            language: LanguageId::Cpp,
            workspace: String::new(),
            companies: Vec::new(),
            preferences: Preferences::default(),
            version: VERSION.to_owned(),
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct Preferences {
    pub verbosity: Verbosity,
    pub template_style: TemplateStyle,
    pub use_emoji: bool,
    pub use_colors: bool,
}

impl Default for Preferences {
    fn default() -> Preferences {
        Preferences {
            verbosity: Verbosity::Normal,
            template_style: TemplateStyle::Documented,
            use_emoji: true,
            use_colors: true,
        }
    }
}

impl Config {
    pub fn to_json(&self) -> Value {
        // The type has only string keys and values that JSON holds.
        serde_json::to_value(self).unwrap_or_default()
    }
}

/// The config file and the settings from the environment, kept apart so that a save never writes a
/// value from the environment.
#[derive(Clone, Debug)]
pub struct ConfigStore {
    path: PathBuf,
    file: Config,
    overrides: EnvOverrides,
}

impl ConfigStore {
    /// Reads the config file, and creates it when it is missing.
    pub fn load(
        path: &Path,
        overrides: EnvOverrides,
        notices: &mut Vec<Notice>,
    ) -> Result<ConfigStore> {
        let mut store = ConfigStore {
            path: path.to_owned(),
            file: Config::default(),
            overrides,
        };
        if path.exists() {
            store.file = store.read()?;
        } else {
            notices.push(Notice::info(
                "No configuration found, creating default configuration",
            ));
            store.save(notices)?;
        }
        notices.extend(store.overrides.warnings.iter().map(Notice::warning));
        Ok(store)
    }

    /// The content of the config file.
    pub fn file(&self) -> &Config {
        &self.file
    }

    pub fn overrides(&self) -> &EnvOverrides {
        &self.overrides
    }

    /// The settings that apply: those of the environment, then those of the file.
    pub fn effective(&self) -> Config {
        let Config {
            language,
            workspace,
            companies,
            preferences,
            version,
        } = self.file.clone();
        let env = &self.overrides;
        Config {
            language: env.language.unwrap_or(language),
            workspace: env.workspace.clone().unwrap_or(workspace),
            companies,
            preferences: Preferences {
                verbosity: env.verbosity.unwrap_or(preferences.verbosity),
                template_style: env.template_style.unwrap_or(preferences.template_style),
                use_emoji: env.use_emoji.unwrap_or(preferences.use_emoji),
                use_colors: env.use_colors.unwrap_or(preferences.use_colors),
            },
            version,
        }
    }

    /// Changes the config file.
    pub fn update(
        &mut self,
        notices: &mut Vec<Notice>,
        change: impl FnOnce(&mut Config),
    ) -> Result<()> {
        change(&mut self.file);
        self.save(notices)
    }

    fn read(&self) -> Result<Config> {
        let path = self.path.display();
        let failed = |what: &str| {
            let cause = format!("FileSystemError: Failed to read {what}: {path}");
            self.error(
                "loadConfig",
                format!("Failed to load configuration: {cause}"),
            )
            .context("error", cause)
        };
        let bytes = fs::read(&self.path).map_err(|_| failed("file"))?;
        let mut value: Value = serde_json::from_str(&String::from_utf8_lossy(&bytes))
            .map_err(|_| failed("JSON file"))?;

        if let Some(language) = value.get("language")
            && !language
                .as_str()
                .is_some_and(|name| LanguageId::parse(name).is_some())
        {
            let supported: Vec<_> = LanguageId::ALL.iter().map(|id| id.name()).collect();
            return Err(self.error(
                "loadConfig",
                format!(
                    "Unsupported language \"{}\" in {path}. Edit \"language\" in that file. \
                         Supported values: {}",
                    js_string(language),
                    supported.join(", ")
                ),
            ));
        }

        let invalid =
            |faults: String| self.error("loadConfig", format!("Invalid configuration: {faults}"));
        let faults = config_faults(&value);
        if !faults.is_empty() {
            return Err(invalid(faults.join(", ")));
        }
        // A list passes the checks, as in JavaScript, and has no key that the program knows.
        if let Some(preferences @ Value::Array(_)) = value.get_mut("preferences") {
            *preferences = Value::Object(Map::new());
        }
        serde_json::from_value(value).map_err(|error| invalid(error.to_string()))
    }

    fn save(&self, notices: &mut Vec<Notice>) -> Result<()> {
        let failed = |cause: String| {
            self.error(
                "saveConfig",
                format!("Failed to save configuration: {cause}"),
            )
            .context("error", cause)
        };
        let value = self.file.to_json();
        let faults = config_faults(&value);
        if !faults.is_empty() {
            return Err(failed(format!(
                "ValidationError: Validation failed for configuration: {}",
                faults.join(", ")
            )));
        }

        if let Some(parent) = self.path.parent() {
            // The write below reports the failure.
            let _ = fs::create_dir_all(parent);
        }
        fs::write(&self.path, js_json_pretty(&value, 2)).map_err(|_| {
            failed(format!(
                "FileSystemError: Failed to write file: {}",
                self.path.display()
            ))
        })?;
        notices.push(Notice::info("Configuration saved successfully"));
        Ok(())
    }

    fn error(&self, operation: &'static str, message: String) -> Error {
        Error::new(Code::Config, message)
            .unexpected(operation)
            .context("path", self.path.display().to_string())
    }
}

/// Everything that is wrong with the content of a config file.
fn config_faults(value: &Value) -> Vec<String> {
    let empty = Map::new();
    let config = match value {
        Value::Object(config) => config,
        Value::Array(_) => &empty,
        _ => return vec!["config must be an object".to_owned()],
    };

    let mut faults = Vec::new();
    if !config.contains_key("language") {
        faults.push("language is required".to_owned());
    }
    match config.get("workspace") {
        None => {}
        Some(Value::String(path)) if utf16_len(path) > 1000 => {
            faults.push("workspace must be no more than 1000 characters long".to_owned());
        }
        Some(Value::String(path)) if path.contains(['<', '>', ':', '"', '|', '?', '*']) => {
            faults.push("workspace contains invalid characters".to_owned());
        }
        Some(Value::String(_)) => {}
        Some(_) => faults.push("workspace must be a string".to_owned()),
    }
    match config.get("companies") {
        None => {}
        Some(Value::Array(companies)) => {
            for (index, company) in companies.iter().enumerate() {
                let field = format!("companies[{index}]");
                faults.extend(text_fault(company, &field).map(|fault| format!("{field}: {fault}")));
            }
        }
        Some(_) => faults.push("companies must be an array".to_owned()),
    }
    match config.get("preferences") {
        None | Some(Value::Array(_)) => {}
        Some(Value::Object(preferences)) => faults.extend(preference_faults(preferences)),
        Some(_) => faults.push("preferences must be an object".to_owned()),
    }
    faults.extend(
        config
            .get("version")
            .and_then(|version| text_fault(version, "version")),
    );
    faults
}

fn preference_faults(preferences: &Map<String, Value>) -> Vec<String> {
    let word = |key: &str, words: Vec<&str>| {
        let value = preferences.get(key)?;
        let known = value.as_str().is_some_and(|text| words.contains(&text));
        (!known).then(|| format!("{key} must be one of: {}", words.join(", ")))
    };
    let boolean = |key: &str| {
        let value = preferences.get(key)?;
        (!value.is_boolean()).then(|| format!("{key} must be a boolean"))
    };
    [
        word(
            "verbosity",
            Verbosity::ALL.iter().map(|item| item.name()).collect(),
        ),
        word(
            "templateStyle",
            TemplateStyle::ALL.iter().map(|item| item.name()).collect(),
        ),
        boolean("useEmoji"),
        boolean("useColors"),
    ]
    .into_iter()
    .flatten()
    .collect()
}

fn text_fault(value: &Value, field: &str) -> Option<String> {
    match value.as_str() {
        None => Some(format!("{field} must be a string")),
        Some("") => Some(format!("{field} cannot be empty")),
        Some(_) => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::tricky_text;
    use proptest::prelude::*;
    use serde_json::json;

    fn verbosity() -> impl Strategy<Value = Verbosity> {
        prop::sample::select(Verbosity::ALL)
    }

    fn template_style() -> impl Strategy<Value = TemplateStyle> {
        prop::sample::select(TemplateStyle::ALL)
    }

    fn preferences() -> impl Strategy<Value = Preferences> {
        (verbosity(), template_style(), any::<bool>(), any::<bool>()).prop_map(
            |(verbosity, template_style, use_emoji, use_colors)| Preferences {
                verbosity,
                template_style,
                use_emoji,
                use_colors,
            },
        )
    }

    fn config() -> impl Strategy<Value = Config> {
        let word =
            || tricky_text().prop_filter("an empty text is invalid", |text| !text.is_empty());
        (
            tricky_text().prop_map(|text| text.replace(['*', '"'], "")),
            prop::collection::vec(word(), 0..3),
            preferences(),
            word(),
        )
            .prop_map(|(workspace, companies, preferences, version)| Config {
                language: LanguageId::Cpp,
                workspace,
                companies,
                preferences,
                version,
            })
    }

    fn overrides() -> impl Strategy<Value = EnvOverrides> {
        (
            prop::option::of("/[a-z]{1,8}"),
            prop::option::of(verbosity()),
            prop::option::of(template_style()),
            prop::option::of(any::<bool>()),
            prop::option::of(any::<bool>()),
        )
            .prop_map(
                |(workspace, verbosity, template_style, use_colors, use_emoji)| EnvOverrides {
                    workspace,
                    language: Some(LanguageId::Cpp),
                    template_style,
                    verbosity,
                    use_colors,
                    use_emoji,
                    warnings: Vec::new(),
                },
            )
    }

    fn load(path: &Path, overrides: EnvOverrides) -> Result<ConfigStore> {
        ConfigStore::load(path, overrides, &mut Vec::new())
    }

    fn load_text(content: &str) -> Result<ConfigStore> {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.json");
        fs::write(&path, content).unwrap();
        load(&path, EnvOverrides::default())
    }

    proptest! {
        // Feature: rs-migration, Property 8: Records survive a round trip
        #[test]
        fn a_saved_config_loads_as_it_was(config in config()) {
            let dir = tempfile::tempdir().unwrap();
            let path = dir.path().join("new/config.json");
            let mut store = load(&path, EnvOverrides::default()).unwrap();
            store.update(&mut Vec::new(), |file| *file = config.clone()).unwrap();
            let loaded = load(&path, EnvOverrides::default()).unwrap();
            prop_assert_eq!(loaded.file(), &config);
        }

        // Feature: rs-migration, Property 9: The environment never reaches the file
        #[test]
        fn an_update_writes_no_value_of_the_environment(
            before in config(), changed in preferences(), overrides in overrides(),
        ) {
            let dir = tempfile::tempdir().unwrap();
            let path = dir.path().join("config.json");
            fs::write(&path, js_json_pretty(&before.to_json(), 2)).unwrap();

            let mut store = load(&path, overrides).unwrap();
            store.update(&mut Vec::new(), |file| file.preferences = changed.clone()).unwrap();

            let expected = Config { preferences: changed, ..before };
            let written = fs::read_to_string(&path).unwrap();
            prop_assert_eq!(written, js_json_pretty(&expected.to_json(), 2));
        }
    }

    #[test]
    fn the_environment_wins_over_the_file() {
        let dir = tempfile::tempdir().unwrap();
        let overrides = EnvOverrides {
            workspace: Some("/env".to_owned()),
            use_emoji: Some(false),
            ..EnvOverrides::default()
        };
        let mut notices = Vec::new();
        let store =
            ConfigStore::load(&dir.path().join("config.json"), overrides, &mut notices).unwrap();
        assert_eq!(store.effective().workspace, "/env");
        assert!(!store.effective().preferences.use_emoji);
        assert_eq!(store.file(), &Config::default());
        assert_eq!(
            notices,
            [
                Notice::info("No configuration found, creating default configuration"),
                Notice::info("Configuration saved successfully")
            ]
        );
    }

    #[test]
    fn a_change_counts_at_once_unless_the_environment_overrides_it() {
        let dir = tempfile::tempdir().unwrap();
        let overrides = EnvOverrides {
            template_style: Some(TemplateStyle::Comprehensive),
            ..EnvOverrides::default()
        };
        let mut store = load(&dir.path().join("config.json"), overrides).unwrap();
        store
            .update(&mut Vec::new(), |file| {
                file.companies = vec!["acme".to_owned()];
                file.preferences.template_style = TemplateStyle::Minimal;
            })
            .unwrap();
        let effective = store.effective();
        assert_eq!(effective.companies, ["acme"]);
        assert_eq!(
            effective.preferences.template_style,
            TemplateStyle::Comprehensive
        );
    }

    #[test]
    fn every_fault_of_a_file_is_reported() {
        let faults = |value: Value| config_faults(&value);
        assert_eq!(faults(json!(null)), ["config must be an object"]);
        assert_eq!(faults(json!([])), ["language is required"]);
        assert_eq!(
            faults(json!({
                "language": "cpp",
                "workspace": "a?b",
                "companies": ["", 1, "ok"],
                "preferences": {"verbosity": "loud", "templateStyle": 1, "useEmoji": "x", "useColors": null},
                "version": "",
            })),
            [
                "workspace contains invalid characters",
                "companies[0]: companies[0] cannot be empty",
                "companies[1]: companies[1] must be a string",
                "verbosity must be one of: quiet, normal, verbose",
                "templateStyle must be one of: minimal, documented, comprehensive",
                "useEmoji must be a boolean",
                "useColors must be a boolean",
                "version cannot be empty",
            ]
        );
        assert_eq!(
            faults(
                json!({"language": "cpp", "workspace": 1, "companies": {}, "preferences": null})
            ),
            [
                "workspace must be a string",
                "companies must be an array",
                "preferences must be an object"
            ]
        );
        assert_eq!(
            faults(json!({"language": "cpp", "workspace": "a".repeat(1001)})),
            ["workspace must be no more than 1000 characters long"]
        );
    }

    #[test]
    fn a_file_that_cannot_be_used_is_a_config_error() {
        for (content, message) in [
            (
                "{ not json",
                "Failed to load configuration: FileSystemError: Failed to read JSON file",
            ),
            (r#"{"language":null}"#, "Unsupported language \"null\" in"),
            (
                r#"{"workspace":""}"#,
                "Invalid configuration: language is required",
            ),
        ] {
            let error = load_text(content).unwrap_err();
            assert!(error.message.starts_with(message), "{}", error.message);
            assert_eq!(error.exit_code(), 3);
        }
    }

    #[test]
    fn unknown_keys_are_dropped_and_missing_ones_have_defaults() {
        let content =
            r#"{"language":"cpp","theme":"dark","preferences":["quiet"],"version":"0.9"}"#;
        let store = load_text(content).unwrap();
        assert_eq!(
            store.file(),
            &Config {
                version: "0.9".to_owned(),
                ..Config::default()
            }
        );
    }
}
