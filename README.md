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

// note: if you pass it all as a single argument, the *command* runs but it's still broken, quotes get split up
spawn(["cmd", "/c", `node test-script.js arg1 arg2 --flag1 "arg3 arg3" --flag2=arg4 --flag3="arg5 arg5"`])
=> stdout: [
  'C:\\Users\\Admin\\AppData\\Local\\mise\\installs\\node\\24.13.1\\node.exe',
  'C:\\projects\\myproject\\test-script.js',
  'arg1',
  'arg2',
  '--flag1',
  '"arg3',
  'arg3"',
  '--flag2=arg4',
  '--flag3="arg5',
  'arg5"'
]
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

then the argument parsing is able to be worked-around for now, but default behavior is quite unintuitive.

## Conclusion

I think `powershell -Command` should probably be made the default as it's available on all modern windows afaik, and has more sane behavior?

Only issue is if people are relying on their inline shell being run in `cmd`, then this would be a breaking change.
