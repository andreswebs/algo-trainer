# Shell Completions

Algo Trainer provides shell completion scripts for popular shells, enabling tab completion for commands, flags, and values.

## Supported Shells

- Zsh
- Bash
- Fish

## Features

- Command completion for all CLI commands (challenge, complete, config, hint, init, list, progress, run, teach)
- Flag completion with descriptions
- Config subcommand completion
- Difficulty and language option completion with predefined values
- Help flag completion for each command

## Zsh Installation

### Method 1: Manual Installation (Recommended)

1. Copy the completion script to a directory in your `$fpath`:

   ```sh
   # Create a completions directory if it doesn't exist
   mkdir -p ~/.zsh/completions

   # Copy the completion script
   cp completions/_algo-trainer ~/.zsh/completions/

   # Add the directory to your fpath in ~/.zshrc (if not already added)
   echo 'fpath=(~/.zsh/completions $fpath)' >> ~/.zshrc

   # Initialize completions (if not already done)
   echo 'autoload -Uz compinit && compinit' >> ~/.zshrc
   ```

2. Restart your shell or reload your configuration:

   ```sh
   source ~/.zshrc
   ```

### Method 2: Using a Plugin Manager

#### Oh My Zsh

```sh
# Copy to Oh My Zsh completions directory
cp completions/_algo-trainer ~/.oh-my-zsh/completions/

# Reload your shell
source ~/.zshrc
```

#### Zinit

Add to your `.zshrc`:

```sh
zinit ice as"completion"
zinit snippet /path/to/algo-trainer/completions/_algo-trainer
```

#### Antigen

Add to your `.zshrc`:

```sh
antigen bundle /path/to/algo-trainer/completions
```

### Method 3: System-wide Installation (Requires sudo)

```sh
# Copy to system completions directory
sudo cp completions/_algo-trainer /usr/local/share/zsh/site-functions/

# Rebuild completion cache
rm -f ~/.zcompdump
exec zsh
```

## Bash Shell

### Installation

#### Bash

**Option 1: User installation (recommended)**

Add the following line to your `~/.bashrc` or `~/.bash_profile`:

```sh
source /path/to/algo-trainer/completions/algo-trainer.bash
```

Then reload your shell configuration:

```sh
source ~/.bashrc
```

**Option 2: System-wide installation**

Copy the completion script to your system's bash completion directory:

```sh
# On most Linux systems
sudo cp completions/algo-trainer.bash /etc/bash_completion.d/algo-trainer

# On macOS with bash-completion installed via Homebrew
cp completions/algo-trainer.bash $(brew --prefix)/etc/bash_completion.d/algo-trainer

# Or to user's local completion directory
mkdir -p ~/.local/share/bash-completion/completions
cp completions/algo-trainer.bash ~/.local/share/bash-completion/completions/algo-trainer
```

## Fish Shell

### Fish Installation

#### Option 1: Copy to Fish completions directory

```sh
cp completions/algo-trainer.fish ~/.config/fish/completions/
```

#### Option 2: Add to fish_complete_path

Add the completions directory to your Fish configuration:

```sh
set -g fish_complete_path $fish_complete_path /path/to/algo-trainer/completions
```

## Troubleshooting

### Completions Not Working

1. **Check if completions are enabled:**

   ```sh
   echo $fpath
   # Should include the directory where _algo-trainer is located
   ```

2. **Rebuild completion cache:**

   ```sh
   rm -f ~/.zcompdump
   compinit
   ```

3. **Verify the completion file is in the right place:**

   ```sh
   # Should show the path to _algo-trainer
   whence -v _algo-trainer
   ```

4. **Check for syntax errors:**

   ```sh
   zsh -n completions/_algo-trainer
   # Should not show any errors
   ```

For Fish:

1. Make sure Fish is restarted or run `source ~/.config/fish/config.fish`
2. Verify the completion file is in the correct location: `ls ~/.config/fish/completions/algo-trainer.fish`
3. Test if Fish can find the completions: `complete -C"algo-trainer " | grep challenge`

### Completions Are Slow

If completions are slow, you might want to enable completion caching:

```sh
# Add to ~/.zshrc
zstyle ':completion:*' use-cache on
zstyle ':completion:*' cache-path ~/.zsh/cache
```

### Completions Show Wrong Options

Make sure you're using the latest version of the completion script:

```sh
# Re-copy the completion script
cp completions/_algo-trainer ~/.zsh/completions/

# Rebuild cache
rm -f ~/.zcompdump
compinit
```

## Development

If you're developing the completion script:

1. Make changes to `completions/_algo-trainer`
2. Test without restarting your shell:

   ```sh
   # Reload the completion
   unfunction _algo-trainer
   autoload -U _algo-trainer
   ```

3. Test the completion:

   ```sh
   algo-trainer <TAB>
   ```

## Contributing

Found a bug or want to add completion for a new command? Contributions are welcome! Please:

1. Test your changes thoroughly
2. Ensure the script has no syntax errors: `zsh -n completions/_algo-trainer`
3. Document any new completions
4. Submit a pull request

## See Also

- [Environment Variables](./environment-variables.md) - Configuration via environment variables
- [Interactive Prompts](./interactive-prompts.md) - Interactive command prompts
  Algo Trainer provides shell completion scripts to enhance your command-line experience with auto-completion for commands, subcommands, and options.

## Updating completions

If you update the Algo Trainer CLI, you may need to reinstall the completion scripts to get the latest commands and options.
