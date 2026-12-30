//! The environment variables that the program reads.

use std::collections::HashMap;

use jiff::Timestamp;
use problem_model::LanguageId;

use super::{TemplateStyle, Verbosity};
use crate::error::{Code, Error, Result};

/// The largest time that JavaScript's `Date` holds, in seconds.
const MAX_EPOCH_SECONDS: i64 = 8_640_000_000_000;

pub const SEED_FORMAT: &str = "A seed is an integer from 0 to 18446744073709551615";

const BOOLEANS: [&str; 4] = ["AT_VERBOSE", "AT_QUIET", "AT_NO_COLOR", "AT_NO_EMOJI"];

/// A copy of the environment of the process.
#[derive(Clone, Debug, Default)]
pub struct EnvVars(HashMap<String, String>);

impl EnvVars {
    /// The value of a variable, where an empty value counts as not set.
    pub fn get(&self, name: &str) -> Option<&str> {
        self.0
            .get(name)
            .map(String::as_str)
            .filter(|value| !value.is_empty())
    }

    fn trimmed(&self, name: &str) -> Option<&str> {
        self.get(name)
            .map(str::trim)
            .filter(|value| !value.is_empty())
    }
}

impl<K: Into<String>, V: Into<String>> FromIterator<(K, V)> for EnvVars {
    fn from_iter<I: IntoIterator<Item = (K, V)>>(vars: I) -> EnvVars {
        EnvVars(
            vars.into_iter()
                .map(|(name, value)| (name.into(), value.into()))
                .collect(),
        )
    }
}

/// The settings that win over those of the config file.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct EnvOverrides {
    pub workspace: Option<String>,
    pub language: Option<LanguageId>,
    pub template_style: Option<TemplateStyle>,
    pub verbosity: Option<Verbosity>,
    pub use_colors: Option<bool>,
    pub use_emoji: Option<bool>,
    pub warnings: Vec<String>,
}

/// What the environment says, checked.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct EnvSettings {
    pub overrides: EnvOverrides,
    pub seed: Option<u64>,
    pub fixed_time: Option<Timestamp>,
    pub config_path: Option<String>,
}

/// Reads and checks every variable of the program.
pub fn validate_env(env: &EnvVars) -> Result<EnvSettings> {
    let language = parsed(
        env,
        "AT_LANGUAGE",
        "languages",
        &names(LanguageId::ALL),
        LanguageId::parse,
    )?;
    let template_style = parsed(
        env,
        "AT_TEMPLATE_STYLE",
        "styles",
        &names(TemplateStyle::ALL),
        TemplateStyle::parse,
    )?;
    let fixed_time = fixed_time(env)?;
    let seed = seed(env)?;
    let [verbose, quiet, no_color, no_emoji] = {
        let mut values = [None; 4];
        for (value, name) in values.iter_mut().zip(BOOLEANS) {
            *value = parsed(
                env,
                name,
                "values",
                "1, 0, true, false, yes, no",
                parse_boolean,
            )?;
        }
        values
    };

    let mut warnings = Vec::new();
    if verbose == Some(true) && quiet == Some(true) {
        warnings.push("Warning: Both AT_VERBOSE and AT_QUIET are set. Using AT_VERBOSE.".into());
    }
    let verbosity = match (verbose, quiet) {
        (Some(true), _) => Some(Verbosity::Verbose),
        (None, Some(true)) => Some(Verbosity::Quiet),
        (Some(false), _) | (None, Some(false)) => Some(Verbosity::Normal),
        (None, None) => None,
    };

    Ok(EnvSettings {
        overrides: EnvOverrides {
            workspace: env.trimmed("AT_WORKSPACE").map(str::to_owned),
            language,
            template_style,
            verbosity,
            use_colors: no_color.map(|off| !off),
            use_emoji: no_emoji.map(|off| !off),
            warnings,
        },
        seed,
        fixed_time,
        config_path: env.trimmed("AT_CONFIG_PATH").map(str::to_owned),
    })
}

fn names<T: Copy + Named>(all: &[T]) -> String {
    all.iter()
        .map(|item| item.name())
        .collect::<Vec<_>>()
        .join(", ")
}

trait Named {
    fn name(self) -> &'static str;
}

impl Named for LanguageId {
    fn name(self) -> &'static str {
        LanguageId::name(self)
    }
}

impl Named for TemplateStyle {
    fn name(self) -> &'static str {
        TemplateStyle::name(self)
    }
}

/// Reads a variable whose value is one word of a list, in any case.
fn parsed<T>(
    env: &EnvVars,
    name: &str,
    kind: &str,
    supported: &str,
    parse: impl Fn(&str) -> Option<T>,
) -> Result<Option<T>> {
    let Some(text) = env.trimmed(name) else {
        return Ok(None);
    };
    parse(&text.to_lowercase()).map(Some).ok_or_else(|| {
        let raw = env.get(name).unwrap_or_default();
        usage(format!(
            "Invalid {name}: \"{raw}\"\nSupported {kind}: {supported}"
        ))
    })
}

fn parse_boolean(text: &str) -> Option<bool> {
    match text {
        "1" | "true" | "yes" | "on" => Some(true),
        "0" | "false" | "no" | "off" => Some(false),
        _ => None,
    }
}

fn fixed_time(env: &EnvVars) -> Result<Option<Timestamp>> {
    const NAME: &str = "SOURCE_DATE_EPOCH";
    let Some(text) = env.trimmed(NAME) else {
        return Ok(None);
    };
    digits(text)
        .and_then(|text| text.parse().ok())
        .filter(|&seconds| seconds <= MAX_EPOCH_SECONDS)
        .and_then(|seconds| Timestamp::from_second(seconds).ok())
        .map(Some)
        .ok_or_else(|| {
            usage(format!(
                "Invalid {NAME}: \"{text}\"\nSupported values: seconds since 1970-01-01 UTC, as a \
                 non-negative integer"
            ))
        })
}

fn seed(env: &EnvVars) -> Result<Option<u64>> {
    let Some(text) = env.trimmed("AT_SEED") else {
        return Ok(None);
    };
    parse_seed(text)
        .map(Some)
        .ok_or_else(|| usage(format!("Invalid AT_SEED: \"{text}\"\n{SEED_FORMAT}")))
}

/// Reads a seed, an integer from 0 to 2^64 - 1.
pub fn parse_seed(text: &str) -> Option<u64> {
    digits(text)?.parse().ok()
}

fn digits(text: &str) -> Option<&str> {
    (!text.is_empty() && text.bytes().all(|byte| byte.is_ascii_digit())).then_some(text)
}

fn usage(message: String) -> Error {
    Error::new(Code::Validation, message)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn settings<const N: usize>(vars: [(&str, &str); N]) -> EnvSettings {
        validate_env(&EnvVars::from_iter(vars)).unwrap()
    }

    fn failure(name: &str, value: &str) -> String {
        let error = validate_env(&EnvVars::from_iter([(name, value)])).unwrap_err();
        assert_eq!(error.exit_code(), 2);
        error.message
    }

    #[test]
    fn nothing_set_overrides_nothing() {
        let blank = [
            "AT_WORKSPACE",
            "AT_LANGUAGE",
            "AT_SEED",
            "AT_QUIET",
            "SOURCE_DATE_EPOCH",
        ];
        for value in ["", "  "] {
            let env = EnvVars::from_iter(blank.map(|name| (name, value)));
            let settings = validate_env(&env).unwrap();
            assert_eq!(settings.overrides, EnvOverrides::default());
            assert_eq!((settings.seed, settings.fixed_time), (None, None));
        }
    }

    #[test]
    fn words_are_read_in_any_case_and_trimmed() {
        let overrides = settings([
            ("AT_WORKSPACE", " /ws "),
            ("AT_LANGUAGE", " CPP "),
            ("AT_TEMPLATE_STYLE", "Minimal"),
            ("AT_NO_COLOR", "ON"),
            ("AT_NO_EMOJI", "off"),
        ])
        .overrides;
        assert_eq!(overrides.workspace.as_deref(), Some("/ws"));
        assert_eq!(overrides.language, Some(LanguageId::Cpp));
        assert_eq!(overrides.template_style, Some(TemplateStyle::Minimal));
        assert_eq!(
            (overrides.use_colors, overrides.use_emoji),
            (Some(false), Some(true))
        );
    }

    #[test]
    fn verbose_wins_over_quiet() {
        let verbosity = |vars| settings::<2>(vars).overrides.verbosity;
        assert_eq!(
            verbosity([("AT_VERBOSE", "1"), ("AT_QUIET", "0")]),
            Some(Verbosity::Verbose)
        );
        assert_eq!(
            verbosity([("AT_VERBOSE", "0"), ("AT_QUIET", "1")]),
            Some(Verbosity::Normal)
        );
        assert_eq!(
            verbosity([("AT_VERBOSE", ""), ("AT_QUIET", "1")]),
            Some(Verbosity::Quiet)
        );
        assert_eq!(
            verbosity([("AT_VERBOSE", ""), ("AT_QUIET", "0")]),
            Some(Verbosity::Normal)
        );
        let both = settings([("AT_VERBOSE", "1"), ("AT_QUIET", "1")]).overrides;
        assert_eq!(both.verbosity, Some(Verbosity::Verbose));
        assert_eq!(
            both.warnings,
            ["Warning: Both AT_VERBOSE and AT_QUIET are set. Using AT_VERBOSE."]
        );
    }

    #[test]
    fn a_wrong_value_names_the_variable_and_what_it_takes() {
        assert_eq!(
            failure("AT_LANGUAGE", "cobol "),
            "Invalid AT_LANGUAGE: \"cobol \"\nSupported languages: cpp"
        );
        assert_eq!(
            failure("AT_TEMPLATE_STYLE", "fancy"),
            "Invalid AT_TEMPLATE_STYLE: \"fancy\"\nSupported styles: minimal, documented, \
             comprehensive"
        );
        for name in BOOLEANS {
            assert_eq!(
                failure(name, "maybe"),
                format!("Invalid {name}: \"maybe\"\nSupported values: 1, 0, true, false, yes, no")
            );
        }
        for value in ["-1", "1.5", "+1", "x", "٣", "18446744073709551616"] {
            assert_eq!(
                failure("AT_SEED", value),
                format!("Invalid AT_SEED: \"{value}\"\n{SEED_FORMAT}")
            );
        }
        for value in ["-1", "1.5", "x", "99999999999999"] {
            assert_eq!(
                failure("SOURCE_DATE_EPOCH", value),
                format!(
                    "Invalid SOURCE_DATE_EPOCH: \"{value}\"\nSupported values: seconds since \
                     1970-01-01 UTC, as a non-negative integer"
                )
            );
        }
    }

    #[test]
    fn the_seed_and_the_time_are_numbers() {
        let settings = settings([
            ("AT_SEED", " 18446744073709551615 "),
            ("SOURCE_DATE_EPOCH", "0086400"),
            ("AT_CONFIG_PATH", " /c.json "),
        ]);
        assert_eq!(settings.seed, Some(u64::MAX));
        assert_eq!(
            settings.fixed_time,
            Some(Timestamp::from_second(86400).unwrap())
        );
        assert_eq!(settings.config_path.as_deref(), Some("/c.json"));
    }
}
