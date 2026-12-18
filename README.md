# Sibe for Visual Studio Code

This extension adds support for the
[Sibe](https://github.com/sibe-lang/sibe) programming language to Visual
Studio Code. It applies to `.sib` source files and `sibe.gtt` manifests.
Language features come from
[whisker-ls](https://github.com/sibe-lang/whisker-ls), which the extension
starts over stdio.

## Features

- Syntax highlighting for `.sib` and `.gtt` files.
- Snippets. For example, `func` expands to a function template.
- File icons for `.sib` and `.gtt` files. The icons are set per language, so
  the active file icon theme stays unchanged.
- Diagnostics and quick fixes.
- Completion, hover, go to definition, and find references.
- Formatting.
- Rename across files.

## Language server

The extension looks for the server in this order:

1. The path in the `sibe.server.path` setting, if set.
2. `bin/whisker-ls.exe` (Windows) or `bin/whisker-ls` inside the extension.
3. A `whisker-ls` directory next to the extension directory.
4. `whisker-ls` on `PATH`.

Messages between the editor and the server can be traced with the
`sibe.trace.server` setting (`off`, `messages`, or `verbose`).

The extension passes `SIBE_STD` to the server. It uses the existing value of
the variable, or a `sibe/std` directory next to the extension directory if one
exists.

## Building

The `bin/` directory is not tracked by Git. Build the `whisker-ls` binary
first, following the instructions in the
[whisker-ls](https://github.com/sibe-lang/whisker-ls) repository, and place it
in `bin/`. Then run:

```
npm install
npm run compile
npm run package
```

`npm run package` writes `sibe-lang-0.1.0.vsix`. Install it with:

```
code --install-extension sibe-lang-0.1.0.vsix
```

The extension requires Visual Studio Code 1.91 or later.

## License

This extension is distributed under the MIT license. See [LICENSE](LICENSE).
