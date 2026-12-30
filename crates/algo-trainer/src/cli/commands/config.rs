//! The `config` command: shows and changes the settings.

use problem_model::LanguageId;
use serde_json::{Value, json};

use crate::cli::args::ConfigArgs;
use crate::cli::output::Output;
use crate::config::{Config, TemplateStyle, Verbosity};
use crate::context::Context;
use crate::error::{Code, Error, Result};
use crate::text::js_string;

const KEY_WIDTH: usize = 20;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Key {
    Language,
    Workspace,
    Companies,
    Verbosity,
    TemplateStyle,
    UseEmoji,
    UseColors,
}

impl Key {
    const ALL: [Key; 7] = [
        Key::Language,
        Key::Workspace,
        Key::Companies,
        Key::Verbosity,
        Key::TemplateStyle,
        Key::UseEmoji,
        Key::UseColors,
    ];

    fn name(self) -> &'static str {
        match self {
            Key::Language => "language",
            Key::Workspace => "workspace",
            Key::Companies => "companies",
            Key::Verbosity => "preferences.verbosity",
            Key::TemplateStyle => "preferences.templateStyle",
            Key::UseEmoji => "preferences.useEmoji",
            Key::UseColors => "preferences.useColors",
        }
    }

    fn parse(text: &str) -> Result<Key> {
        Key::ALL
            .into_iter()
            .find(|key| key.name() == text)
            .ok_or_else(|| {
                Error::new(
                    Code::Validation,
                    format!("Invalid configuration key: {text}"),
                )
                .hint(format!(
                    "Valid keys: {}",
                    Key::ALL.map(Key::name).join(", ")
                ))
            })
    }

    fn value(self, config: &Config) -> Value {
        let preferences = &config.preferences;
        match self {
            Key::Language => json!(config.language),
            Key::Workspace => json!(config.workspace),
            Key::Companies => json!(config.companies),
            Key::Verbosity => json!(preferences.verbosity),
            Key::TemplateStyle => json!(preferences.template_style),
            Key::UseEmoji => json!(preferences.use_emoji),
            Key::UseColors => json!(preferences.use_colors),
        }
    }

    fn copy(self, from: &Config, to: &mut Config) {
        match self {
            Key::Language => to.language = from.language,
            Key::Workspace => to.workspace.clone_from(&from.workspace),
            Key::Companies => to.companies.clone_from(&from.companies),
            Key::Verbosity => to.preferences.verbosity = from.preferences.verbosity,
            Key::TemplateStyle => to.preferences.template_style = from.preferences.template_style,
            Key::UseEmoji => to.preferences.use_emoji = from.preferences.use_emoji,
            Key::UseColors => to.preferences.use_colors = from.preferences.use_colors,
        }
    }

    /// Reads the value of this key into a config.
    fn read(self, text: &str, config: &mut Config) -> std::result::Result<(), String> {
        let preferences = &mut config.preferences;
        match self {
            Key::Workspace => text.clone_into(&mut config.workspace),
            Key::Companies => {
                config.companies = text
                    .split(',')
                    .map(str::trim)
                    .filter(|company| !company.is_empty())
                    .map(str::to_owned)
                    .collect();
            }
            Key::Language => {
                config.language = LanguageId::parse(text).ok_or_else(|| {
                    invalid(
                        "language",
                        text,
                        LanguageId::ALL.iter().map(|item| item.name()),
                    )
                })?;
            }
            Key::Verbosity => {
                preferences.verbosity = Verbosity::parse(text).ok_or_else(|| {
                    invalid(
                        "verbosity",
                        text,
                        Verbosity::ALL.iter().map(|item| item.name()),
                    )
                })?;
            }
            Key::TemplateStyle => {
                preferences.template_style = TemplateStyle::parse(text).ok_or_else(|| {
                    let styles = TemplateStyle::ALL.iter().map(|item| item.name());
                    invalid("template style", text, styles)
                })?;
            }
            Key::UseEmoji => preferences.use_emoji = read_boolean(text)?,
            Key::UseColors => preferences.use_colors = read_boolean(text)?,
        }
        Ok(())
    }
}

fn invalid(what: &str, text: &str, options: impl Iterator<Item = &'static str>) -> String {
    let options: Vec<_> = options.collect();
    format!(
        "Invalid {what}: {text}. Valid options: {}",
        options.join(", ")
    )
}

fn read_boolean(text: &str) -> std::result::Result<bool, String> {
    match text.to_lowercase().as_str() {
        "true" | "1" | "yes" => Ok(true),
        "false" | "0" | "no" => Ok(false),
        _ => Err(invalid(
            "boolean value",
            text,
            ["true", "false", "1", "0", "yes", "no"].into_iter(),
        )),
    }
}

pub fn run(args: &ConfigArgs, ctx: &mut Context) -> Result<()> {
    // An empty argument counts as a missing one.
    let given = |arg: &Option<String>| arg.clone().filter(|text| !text.is_empty());
    let (action, key, value) = (given(&args.action), given(&args.key), given(&args.value));

    match action.as_deref().unwrap_or("list") {
        "list" => {
            list(&ctx.config.effective(), args.json, &mut ctx.output);
            Ok(())
        }
        "get" => {
            let key = key.ok_or_else(|| {
                Error::new(Code::Validation, "Key is required for \"get\" subcommand")
                    .hint("Usage: algo-trainer config get <key>")
            })?;
            get(Key::parse(&key)?, args.json, ctx);
            Ok(())
        }
        "set" => {
            let (key, value) = key.zip(value).ok_or_else(|| {
                Error::new(
                    Code::Validation,
                    "Key and value are required for \"set\" subcommand",
                )
                .hint("Usage: algo-trainer config set <key> <value>")
            })?;
            set(Key::parse(&key)?, &value, ctx)
        }
        "reset" => reset(key.as_deref().map(Key::parse).transpose()?, ctx),
        other => Err(
            Error::new(Code::Validation, format!("Unknown subcommand: {other}"))
                .hint("Valid subcommands: list, get, set, reset"),
        ),
    }
}

fn list(config: &Config, json: bool, output: &mut Output) {
    if json {
        output.json(&config.to_json());
        return;
    }
    let or = |text: String, empty: &str| {
        if text.is_empty() {
            empty.to_owned()
        } else {
            text
        }
    };

    output.info("Current configuration:");
    output.newline();
    output.key_value("language", config.language.name(), KEY_WIDTH);
    output.key_value(
        "workspace",
        &or(config.workspace.clone(), "(not set)"),
        KEY_WIDTH,
    );
    output.key_value(
        "companies",
        &or(config.companies.join(", "), "(none)"),
        KEY_WIDTH,
    );
    output.newline();

    let preferences = &config.preferences;
    output.log("  Preferences:");
    output.indented(|output| {
        output.key_value("verbosity", preferences.verbosity.name(), KEY_WIDTH);
        output.key_value(
            "templateStyle",
            preferences.template_style.name(),
            KEY_WIDTH,
        );
        output.key_value("useEmoji", &preferences.use_emoji.to_string(), KEY_WIDTH);
        output.key_value("useColors", &preferences.use_colors.to_string(), KEY_WIDTH);
    });
    output.newline();
    output.key_value("version", &config.version, KEY_WIDTH);
}

fn get(key: Key, json: bool, ctx: &mut Context) {
    let config = ctx.config.effective();
    let value = key.value(&config);
    if json {
        ctx.output.json(&json!({ key.name(): value }));
        return;
    }
    let text = if key == Key::Companies {
        config.companies.join(", ")
    } else {
        js_string(&value)
    };
    ctx.output.log(&format!("{} = {text}", key.name()));
}

fn set(key: Key, text: &str, ctx: &mut Context) -> Result<()> {
    let failed = |details: String| failure("Failed to set configuration value", details);
    let mut wanted = Config::default();
    key.read(text, &mut wanted).map_err(failed)?;
    change(key, &wanted, ctx).map_err(|error| failed(error.message))?;
    ctx.output.success(&format!("Set {} = {text}", key.name()));
    Ok(())
}

fn reset(key: Option<Key>, ctx: &mut Context) -> Result<()> {
    let failed = |error: Error| failure("Failed to reset configuration", error.message);
    let defaults = Config::default();
    if let Some(key) = key {
        change(key, &defaults, ctx).map_err(failed)?;
        ctx.output
            .success(&format!("Reset {} to default value", key.name()));
        return Ok(());
    }

    let mut notices = Vec::new();
    let result = ctx.config.update(&mut notices, |config| *config = defaults);
    ctx.output.notices(notices);
    result.map_err(failed)?;
    ctx.output.info("Configuration reset to defaults");
    ctx.output.success("Configuration reset to defaults");
    Ok(())
}

/// Copies one setting to the config file, and warns when the environment hides it.
fn change(key: Key, wanted: &Config, ctx: &mut Context) -> Result<()> {
    let mut notices = Vec::new();
    let result = ctx
        .config
        .update(&mut notices, |config| key.copy(wanted, config));
    ctx.output.notices(notices);
    result?;

    let effective = key.value(&ctx.config.effective());
    if effective != key.value(wanted) {
        ctx.output.warn(&format!(
            "{} is overridden by an environment variable; effective value is {}",
            key.name(),
            js_string(&effective)
        ));
    }
    Ok(())
}

/// A value that the program refuses ends with the exit code of a config error, as a failed save does.
fn failure(message: &str, details: String) -> Error {
    Error::new(Code::Config, message).details(details)
}
