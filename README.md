# tree-sitter-bfm

A [tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for [Birdcar Flavored Markdown](https://github.com/birdcar/markdown-spec) (BFM), a superset of CommonMark/GFM that adds directive blocks, extended task markers, task modifiers, and mentions.

Designed to layer on top of `tree-sitter-markdown` via injection queries, so your existing Markdown highlighting stays intact while BFM syntax gets its own parse trees. The companion Neovim plugin [bfm.nvim](https://github.com/birdcar/bfm.nvim) handles installation and configuration of the injection queries automatically.

## What BFM adds to Markdown

BFM extends standard Markdown with three categories of syntax. The block-level grammar handles directive blocks:

```markdown
@callout type=warning title="Breaking Change"
The API response format has changed.
@endcallout
```

The inline-level grammar handles task markers, modifiers, and mentions:

```markdown
- [>] Call the dentist //due:2025-03-01
- [o] Team retro //due:2025-02-07 //every:2-weeks
- [ ] Review @sarah's PR //hard
```

Task markers go beyond the standard `[ ]` and `[x]` checkboxes with 7 states:

| Marker | Meaning     |
|--------|-------------|
| `[ ]`  | Open        |
| `[x]`  | Done        |
| `[>]`  | Scheduled   |
| `[<]`  | Migrated    |
| `[-]`  | Irrelevant  |
| `[o]`  | Event       |
| `[!]`  | Priority    |

Task modifiers attach metadata inline with `//key:value` syntax (or `//flag` for boolean modifiers). Mentions use `@identifier` with support for dots, hyphens, and underscores in identifiers.

## Split parser architecture

This grammar ships as two separate tree-sitter parsers, mirroring the same split that `tree-sitter-markdown` itself uses:

- **`bfm`** (block-level) -- parses `@name`/`@endname` directive blocks with positional and key-value parameters, nested directives, and multiline bodies. Defined in `grammar.js`.
- **`bfm_inline`** (inline-level) -- parses task markers, task modifiers, and mentions within inline content. Defined in `bfm-inline/grammar.js`.

The block parser injects `bfm_inline` into directive body lines, so inline BFM syntax inside directives gets parsed too.

## Installation

### With nvim-treesitter

Register both parsers as custom parsers in your Neovim config. With lazy.nvim:

```lua
require("nvim-treesitter.parsers").get_parser_configs().bfm = {
  install_info = {
    url = "https://github.com/birdcar/tree-sitter-bfm",
    files = { "src/parser.c" },
    branch = "main",
  },
}

require("nvim-treesitter.parsers").get_parser_configs().bfm_inline = {
  install_info = {
    url = "https://github.com/birdcar/tree-sitter-bfm",
    files = { "src/parser.c" },
    location = "bfm-inline",
    branch = "main",
  },
}
```

Then install both parsers:

```
:TSInstall bfm bfm_inline
```

### With bfm.nvim (recommended)

The [bfm.nvim](https://github.com/birdcar/bfm.nvim) plugin handles parser registration, installation, and injection query setup for you. If you are using BFM in Neovim, that plugin is the easiest path.

## Query files

The repository contains two sets of query files that serve different purposes.

### `queries/` -- parser queries

These ship with the grammar itself and define how tree-sitter clients should highlight and fold BFM nodes:

- `queries/bfm/highlights.scm` -- highlights directive open/close tags as `@keyword`, directive names as `@function`, key-value params as `@property`, and positional params as `@string.uri`.
- `queries/bfm/folds.scm` -- makes directive blocks foldable.
- `queries/bfm/injections.scm` -- injects `bfm_inline` into directive body lines.
- `queries/bfm_inline/highlights.scm` (in `bfm-inline/`) -- highlights each task marker state with a distinct capture (`@bfm.task.open`, `@bfm.task.done`, `@bfm.task.scheduled`, etc.), modifier keys as `@attribute`, modifier values as `@string`, and mention identifiers as `@tag`.

### `nvim-queries/` -- host injection queries

These are injection queries for the *host* markdown parsers. They tell Neovim's tree-sitter to inject `bfm` into `markdown` section nodes and `bfm_inline` into `markdown_inline` inline nodes. The `bfm.nvim` plugin copies these into the right runtime path so the injection chain works:

```
markdown -> bfm (block directives)
markdown_inline -> bfm_inline (task markers, modifiers, mentions)
bfm body_line -> bfm_inline (inline syntax inside directives)
```

## Grammar structure

### Block grammar (`bfm`)

```
document
  directive_block
    directive_open
      directive_name        -- e.g. "callout"
      directive_params?
        key_value_param     -- e.g. type=warning, title="Breaking Change"
        positional_param    -- e.g. https://example.com
    directive_body?
      body_line             -- non-directive content
      directive_block       -- nested directives
    directive_close
      directive_name
```

Directives open with `@name` and close with `@endname`. Parameters can be positional (bare values) or key-value pairs with optional quoted values supporting escape sequences. Directives nest arbitrarily.

### Inline grammar (`bfm_inline`)

```
inline
  task_marker
    marker_state            -- one of: " ", "x", ">", "<", "-", "o", "!"
  task_modifier
    modifier_key            -- e.g. "due", "every", "hard"
    modifier_value?         -- e.g. "2025-03-01", "weekly"
  mention
    mention_identifier      -- e.g. "sarah", "dev-team", "john.doe"
```

Modifier values extend until the next `//`, end of line, or end of input, which means values can contain spaces (useful for cron expressions like `//cron:0 9 * * 1`).

## Testing

The grammar has 33 passing tests (13 block-level, 20 inline-level) covering directives, parameters, nesting, all 7 task marker states, modifiers with and without values, and mentions.

Run the block-level tests:

```sh
npm run test
```

Run the inline-level tests:

```sh
cd bfm-inline && npm run test
```

Regenerate both parsers after grammar changes:

```sh
npm run generate:all
```

Parse a file to inspect the tree:

```sh
npm run parse -- path/to/file.md
```

## Development

Requires `tree-sitter-cli` v0.26+. Install dependencies for both grammars:

```sh
npm install
cd bfm-inline && npm install
```

The test corpus files live in `test/corpus/` (block) and `bfm-inline/test/corpus/` (inline). Each test case defines input text and the expected S-expression parse tree.

## License

MIT -- Nick Birdwell
