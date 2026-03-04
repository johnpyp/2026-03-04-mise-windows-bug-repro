const { spawn } = require("child_process");

const args = ["arg1", "arg2", "--flag1", "arg3 arg3", "--flag2=arg4", "--flag3=arg5 arg5"];

function run(label, cmdArgs) {
  return new Promise((resolve) => {
    console.log(`=== ${label} ===`);
    const proc = spawn(cmdArgs[0], cmdArgs.slice(1));

    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (d) => (stdout += d));
    proc.stderr.on("data", (d) => (stderr += d));
    proc.on("close", (code) => {
      console.log("stdout:", stdout);
      console.log("stderr:", stderr);
      console.log("exitCode:", code);
      console.log();
      resolve();
    });
  });
}

(async () => {
  // works
  await run("Run 1: single string to cmd /c - should work", [
    "cmd",
    "/c",
    `node test-script.js arg1 arg2 --flag1 "arg3 arg3" --flag2=arg4 --flag3="arg5 arg5"`,
  ]);

  // works
  await run("Run 2: separate args to cmd /c - should work", [
    "cmd",
    "/c",
    "node",
    "test-script.js",
    ...args,
  ]);

  // works
  await run("Run 3: compound args testing #1 - should work", ["cmd", "/c", "node test-script.js", `arg`]);

  // breaks
  await run("Run 4: compound args testing #2 - should fail", ["cmd", "/c", "node test-script.js", `arg arg2`]);

  // works
  await run("Run 5: compound args testing #3 - should work", ["cmd", "/c", "node test-script.js", `arg`, `arg2`]);

  // breaks
  await run("Run 6: compound args testing #4 - should fail", ["cmd", "/c", "node test-script.js", `"arg"`]);

  // works
  await run("Pwsh 1: compound args testing #1 - should work", ["pwsh", "-c", "node test-script.js", `"arg"`]);

  // works
  await run("Pwsh 2: compound args testing #2 - should work", ["pwsh", "-c", "node test-script.js", `arg1 arg2`]);

  // works
  await run("Pwsh 3: compound args testing #3 - should work", ["pwsh", "-c", "node test-script.js", `arg1 arg2`, `"arg3 arg3"`]);

  // works
  await run("Pwsh 4: compound args testing #4 - should work", ["pwsh", "-c", "node test-script.js", ...args]);
})();

