# Mise windows cmd / pwsh bug repro

Mise passing args to cmd in tasks

## Setup

On **windows** -

Example task:

```
[tasks.my-task]
run = "node test-script.js"
```

Use:
```
mise run my-task // works
mise run my-task arg1 // works
mise run my-task arg1 arg2 // works

mise run my-task "arg1 arg2" // fails!
mise run my-task // fails!
```

## Problem

Looks like mise runs that tasks on windows like so (pseudocode):

```
spawn(["cmd", "/c", "<run string>", ...passedArguments])
```

Expanding out to something like:
```
// mise run my-task arg1 arg2 // works
spawn(["cmd", "/c", "node test-script.js", "arg1", "arg2"])

// mise run my-task "arg1 arg2" // fails!
spawn(["cmd", "/c", "node test-script.js", "arg1 arg2"])
```

My conclusion is that cmd arg parsing is quite silly, but if you use powershell (5.1 included in windows, or powershell 7+):

```
spawn(["pwsh", "-c", "node test-script.js", "arg1", "arg2"]) // works, arguments parsed as expected

spawn(["pwsh", "-c", "node test-script.js", "arg1 arg2"]) // works, arguments parsed as expected
spawn(["pwsh", "-c", "node test-script.js", "arg1 arg2", "\"arg1 arg2\""]) // still works, arguments parsed as expected
```
See index.js and results.txt for a full breakdown of other permutations of this.

## Mise

In mise if you add:

```
[settings]
windows_default_inline_shell_args = "powershell -Command" // available on all modern windows

[settings]
windows_default_inline_shell_args = "pwsh -c" // after installing modern powershell
```

then the argument parsing is fixed. 

## Conclusion

I think `powershell -Command` should probably be made the default as it's available on all modern windows afaik, and has more sane behavior?

Only issue is if people are relying on their inline shell being run in `cmd`, then this would be a breaking change.
