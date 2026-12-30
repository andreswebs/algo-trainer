# Shell Completions

`algo-trainer completions <shell>` prints a script that lets your shell complete commands and flags when you press Tab. It supports `bash`, `zsh` and `fish`.

The script completes:

- the commands, with their descriptions in zsh and fish
- the flags of each command
- the values of `--difficulty`
- in bash and zsh, the shells that `completions` takes

It does not complete the slugs of problems, languages, or the settings of `config`.

## Zsh

Write the script to a directory in your `fpath`, under the name `_algo-trainer`:

```sh
mkdir -p ~/.zsh/completions
algo-trainer completions zsh > ~/.zsh/completions/_algo-trainer
```

If the directory is new, add these lines to `~/.zshrc`. If your `~/.zshrc` calls `compinit` already, for example through Oh My Zsh, put only the first line there, above that call:

```sh
fpath=(~/.zsh/completions $fpath)
autoload -Uz compinit && compinit
```

Then start a new shell.

## Bash

Write the script to the directory where the `bash-completion` package looks for the scripts of a user:

```sh
mkdir -p ~/.local/share/bash-completion/completions
algo-trainer completions bash > ~/.local/share/bash-completion/completions/algo-trainer
```

Without that package, add this line to `~/.bashrc` instead. On macOS, add it to `~/.bash_profile`:

```sh
eval "$(algo-trainer completions bash)"
```

Then start a new shell.

## Fish

```sh
mkdir -p ~/.config/fish/completions
algo-trainer completions fish > ~/.config/fish/completions/algo-trainer.fish
```

Fish loads the file by itself.

## After an update

The script does not change when you update the program. Run the command for your shell again, to complete new commands and flags. The `eval` line for bash needs nothing.

## Troubleshooting

### Nothing is completed

1. Check that the shell finds the program:

   ```sh
   command -v algo-trainer
   ```

2. In zsh, check that the directory is in `fpath`, then delete the cache and start a new shell:

   ```sh
   print -l $fpath | grep completions
   rm -f ~/.zcompdump
   exec zsh
   ```

3. In bash, check that the script is loaded. This prints a line that starts with `complete` after you have pressed Tab once:

   ```sh
   complete -p algo-trainer
   ```

4. In fish, ask for the completions directly:

   ```sh
   complete -C "algo-trainer " | grep challenge
   ```

### Old options are shown

Write the script again, as in [After an update](#after-an-update). In zsh, delete `~/.zcompdump` as well.

## Development

There is no completion file in the repository. The program generates the scripts from the definitions of its flags in `crates/algo-trainer/src/cli/args.rs`, so a new command or flag is completed without more work.

## See Also

- [Environment Variables](./environment-variables.md) - Configuration via environment variables
- [Interactive Prompts](./interactive-prompts.md) - Interactive command prompts
