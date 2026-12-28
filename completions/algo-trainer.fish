# Fish shell completions for Algo Trainer (algo-trainer)
#
# Installation:
#   Copy this file to ~/.config/fish/completions/algo-trainer.fish
#   Or add to your fish_complete_path:
#     set -g fish_complete_path $fish_complete_path /path/to/algo-trainer/completions

# Main command description
complete -c algo-trainer -f -d 'Algo Trainer - Practice algorithmic problem solving'

# Global flags
complete -c algo-trainer -s h -l help -d 'Show help message'
complete -c algo-trainer -s v -l version -d 'Show version information'
complete -c algo-trainer -l verbose -d 'Enable verbose output'
complete -c algo-trainer -l quiet -d 'Suppress non-essential output'
complete -c algo-trainer -l no-color -d 'Disable colored output'
complete -c algo-trainer -l no-emoji -d 'Disable emoji in output'
complete -c algo-trainer -s c -l config -d 'Specify custom config file path' -r

# Commands
complete -c algo-trainer -n '__fish_use_subcommand' -a challenge -d 'Start a new coding challenge'
complete -c algo-trainer -n '__fish_use_subcommand' -a complete -d 'Mark a problem as completed'
complete -c algo-trainer -n '__fish_use_subcommand' -a config -d 'Manage configuration settings'
complete -c algo-trainer -n '__fish_use_subcommand' -a hint -d 'Get progressive hints for a problem'
complete -c algo-trainer -n '__fish_use_subcommand' -a init -d 'Initialize a new workspace'
complete -c algo-trainer -n '__fish_use_subcommand' -a list -d 'List and filter available problems'
complete -c algo-trainer -n '__fish_use_subcommand' -a progress -d 'View progress stats and completion'
complete -c algo-trainer -n '__fish_use_subcommand' -a run -d 'Build and run the scaffolded solution'
complete -c algo-trainer -n '__fish_use_subcommand' -a teach -d 'Manage AI teaching scripts'

# challenge command options
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s d -l difficulty -d 'Filter by difficulty' -x -a 'easy medium hard'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s c -l category -d 'Filter by category'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s t -l topic -d 'Filter by topic'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s l -l language -d 'Override default language' -x -a 'cpp'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s f -l force -d 'Overwrite existing files'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -l random -d 'Start random problem'
complete -c algo-trainer -n '__fish_seen_subcommand_from challenge' -s h -l help -d 'Show help message'

# complete command options
complete -c algo-trainer -n '__fish_seen_subcommand_from complete' -s n -l notes -d 'Add completion notes' -r
complete -c algo-trainer -n '__fish_seen_subcommand_from complete' -s l -l language -d 'Language of the solution to complete' -x -a 'cpp'
complete -c algo-trainer -n '__fish_seen_subcommand_from complete' -l no-archive -d 'Keep files in current workspace'
complete -c algo-trainer -n '__fish_seen_subcommand_from complete' -s h -l help -d 'Show help message'

# config command subcommands
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and not __fish_seen_subcommand_from list get set reset' -a list -d 'List all configuration values'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and not __fish_seen_subcommand_from list get set reset' -a get -d 'Get a configuration value'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and not __fish_seen_subcommand_from list get set reset' -a set -d 'Set a configuration value'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and not __fish_seen_subcommand_from list get set reset' -a reset -d 'Reset configuration to defaults'

# config command options
complete -c algo-trainer -n '__fish_seen_subcommand_from config' -l json -d 'Output in JSON format'
complete -c algo-trainer -n '__fish_seen_subcommand_from config' -s h -l help -d 'Show help message'

# config keys for get/set/reset
set -l config_keys 'language' 'workspace' 'aiEnabled' 'companies' 'preferences.theme' 'preferences.verbosity' 'preferences.autoSave' 'preferences.templateStyle' 'preferences.useEmoji' 'preferences.useColors'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and __fish_seen_subcommand_from get' -a "$config_keys" -d 'Configuration key'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and __fish_seen_subcommand_from set' -a "$config_keys" -d 'Configuration key'
complete -c algo-trainer -n '__fish_seen_subcommand_from config; and __fish_seen_subcommand_from reset' -a "$config_keys" -d 'Configuration key'

# hint command options
complete -c algo-trainer -n '__fish_seen_subcommand_from hint' -l level -d 'Get specific hint level (1-3)' -x -a '1 2 3'
complete -c algo-trainer -n '__fish_seen_subcommand_from hint' -s a -l all -d 'Show all available hints'
complete -c algo-trainer -n '__fish_seen_subcommand_from hint' -s h -l help -d 'Show help message'

# init command options
complete -c algo-trainer -n '__fish_seen_subcommand_from init' -s f -l force -d 'Reinitialize existing workspace'
complete -c algo-trainer -n '__fish_seen_subcommand_from init' -s h -l help -d 'Show help message'

# list command options
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -s d -l difficulty -d 'Filter by difficulty' -x -a 'easy medium hard'
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -s c -l category -d 'Filter by category'
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -s s -l search -d 'Search in title/description' -r
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -s l -l limit -d 'Limit results' -r
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -l json -d 'Output in JSON format'
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -l verbose -d 'Show full descriptions'
complete -c algo-trainer -n '__fish_seen_subcommand_from list' -s h -l help -d 'Show help message'

# progress command options
complete -c algo-trainer -n '__fish_seen_subcommand_from progress' -s d -l detailed -d 'Show detailed breakdown'
complete -c algo-trainer -n '__fish_seen_subcommand_from progress' -s c -l category -d 'Group by category'
complete -c algo-trainer -n '__fish_seen_subcommand_from progress' -l json -d 'Output in JSON format'
complete -c algo-trainer -n '__fish_seen_subcommand_from progress' -s h -l help -d 'Show help message'

# run command options
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -s l -l language -d 'Override the detected language' -x -a 'cpp'
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -s i -l input -d 'Input file' -r -F
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -s e -l expected -d 'Expected output file' -r -F
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -l no-build -d 'Skip the build steps'
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -l no-diff -d 'Print the output without comparing it'
complete -c algo-trainer -n '__fish_seen_subcommand_from run' -s h -l help -d 'Show help message'

# teach command options
complete -c algo-trainer -n '__fish_seen_subcommand_from teach; and not __fish_seen_subcommand_from generate validate info' -a generate -d 'Generate a teaching script'
complete -c algo-trainer -n '__fish_seen_subcommand_from teach; and not __fish_seen_subcommand_from generate validate info' -a validate -d 'Validate a teaching script'
complete -c algo-trainer -n '__fish_seen_subcommand_from teach; and not __fish_seen_subcommand_from generate validate info' -a info -d 'Show current teaching session info'
complete -c algo-trainer -n '__fish_seen_subcommand_from teach; and __fish_seen_subcommand_from validate' -F
complete -c algo-trainer -n '__fish_seen_subcommand_from teach' -l output -d 'Output path for generated script' -r -F
complete -c algo-trainer -n '__fish_seen_subcommand_from teach' -s h -l help -d 'Show help message'
