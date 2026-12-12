const cli = Bun.resolveSync("firebase-tools/lib/bin/firebase.js", import.meta.dir);
const bun = process.execPath.includes(" ") ? `"${process.execPath}"` : process.execPath;

const firebase = Bun.spawn(
  [
    "node",
    cli,
    "emulators:exec",
    "--project",
    "demo-folio",
    "--only",
    "auth,firestore",
    `${bun} test`,
  ],
  { cwd: `${import.meta.dir}/..`, stdio: ["inherit", "inherit", "inherit"] },
);

process.exit(await firebase.exited);

export {};
