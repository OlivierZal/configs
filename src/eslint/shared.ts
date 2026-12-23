// Every fragment the two family presets assemble from. Rules that read
// differently per family (Homey webview constraints, wire-protocol
// vocabularies) live in the presets; per-repo verdicts (documented
// `'off'` ledgers, the ignores of a repository's own outputs) stay in
// each consumer's overlay.
import type { Linter } from 'eslint'
import { recommended as commentsRecommended } from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { type Config, type defineConfig, globalIgnores } from 'eslint/config'
import { flatConfigs as importXConfigs } from 'eslint-plugin-import-x'
import { jsdoc } from 'eslint-plugin-jsdoc'
import { configs as packageJsonConfigs } from 'eslint-plugin-package-json'
import { Alphabet } from 'eslint-plugin-perfectionist/alphabet'
import { configs as regexpConfigs } from 'eslint-plugin-regexp'
import { configs as ymlConfigs } from 'eslint-plugin-yml'
import { configs as tsConfigs } from 'typescript-eslint'
import js from '@eslint/js'
import json from '@eslint/json'
import markdown from '@eslint/markdown'
import vitest from '@vitest/eslint-plugin'
import prettier from 'eslint-config-prettier/flat'
import unicorn from 'eslint-plugin-unicorn'

import {
  buildImportGroup,
  typeLikeSortOptions,
  typeSortOptions,
} from './helpers.ts'

/**
 * One type a template literal may interpolate, as the `allow` option of
 * `@typescript-eslint/restrict-template-expressions` takes it: where it
 * is declared (`lib`, `package` or `file`) and its name.
 */
export interface TemplateExpressionAllowEntry {
  readonly from: string
  readonly name: string
}

// Typed more narrowly than the `Config` slot (`Record<string,
// unknown>`) so consumers can spread `parserOptions`.
/**
 * The parser options of both main blocks: the project service, with
 * the root JavaScript config files typed by its default project.
 */
export const mainLanguageOptions: { parserOptions: Linter.ParserOptions } = {
  parserOptions: {
    // Root `*.config.js` files (typedoc) live outside every tsconfig;
    // the default project types them so the type-aware rules still
    // apply. (`allowDefaultProject` accepts no `**` globs.)
    projectService: { allowDefaultProject: ['*.config.js', '*.config.mjs'] },
    warnOnUnsupportedTypeScriptVersion: false,
  },
}

/**
 * Keeps the agent sessions' directory out of every run. `.claude/`
 * holds their settings and their worktrees, each a checkout of the very
 * repository: linted, a worktree reports every file a second time and
 * fails the resolution of its imports from a root with no
 * `node_modules`. git ignores the directory in every repository of the
 * family and ESLint reads no `.gitignore`, so the presets say it once.
 */
export const agentSessionsIgnore: Config = globalIgnores(
  ['.claude/'],
  '@olivierzal/configs/agent-sessions',
)

/**
 * The rules no directive switches off, in any file a preset lints. A
 * block that restricts more restates these: its options replace the
 * main block's, they do not add to them.
 */
export const restrictedDisables: readonly string[] = [
  '@typescript-eslint/naming-convention',
]

/**
 * Makes an `eslint-disable` directive or an inline configuration that
 * changes nothing an error, in every file a preset lints.
 */
export const linterOptionsBlock: Config = {
  linterOptions: {
    reportUnusedDisableDirectives: 'error',
    reportUnusedInlineConfigs: 'error',
  },
}

// `eslint/config` exports `defineConfig` but not the type of what it
// accepts, and the flat `Config` it exports has no `extends`: a block
// that extends is typed as one element of `defineConfig`'s own
// parameter, which is exactly where a consumer passes it.
/**
 * One element of what `defineConfig` accepts: a config block that may
 * carry `extends`, which the flat `Config` type has no slot for.
 */
export type ConfigWithExtends = Exclude<
  Parameters<typeof defineConfig>[number],
  readonly unknown[]
>

// The third-party presets both family main blocks extend, in this
// order. `regexp` sits before `prettier` and, like every preset here,
// before the family table: the table's `prefer-regex-literals` options
// must win over the preset's bare `'error'` (rules apply after extends;
// pinned by a test). `prettier` is last so it can neutralize formatting
// rules from the presets above it.
/**
 * The third-party presets both main blocks extend, in the order they
 * apply; the family table comes after them and wins.
 */
export const mainExtends: NonNullable<ConfigWithExtends['extends']> = [
  js.configs.recommended,
  unicorn.configs.recommended,
  tsConfigs.strictTypeChecked,
  tsConfigs.stylisticTypeChecked,
  importXConfigs.errors,
  importXConfigs.typescript,
  commentsRecommended,
  regexpConfigs['flat/recommended'],
  prettier,
]

// The one "single varying part" policy of the two ternary rules.
// `prefer-ternary` (statements) and `prefer-minimal-ternary` (expressions)
// use the same shallow matching, and their shape options carry the same
// meaning by the author's doc — so the family states them ONCE and a
// test pins both rules to this object. `checkVaryingBase`: an `if`/`else`
// or ternary whose branches differ only by the callee or the base
// becomes `(test ? a : b)(value)` / `(test ? a : b).foo`.
// `checkComputedMemberAccess` stays off on both: `object[test ? 'a' :
// 'b']` puts member names in strings, out of reach of rename and
// find-references.
const ternaryShapeOptions: { readonly checkVaryingBase: boolean } = {
  checkVaryingBase: true,
}

// `eslint-plugin-unicorn` 74 ships its comment-expiry rule hollow:
// `checkDates` and `allowWarningComments` default to false/true, so a
// dated warning comment never expired and an undated one was never a
// report. Stated wherever the rule runs (the main table, Markdown,
// HTML, CSS — a severity-only entry falls back to the plugin defaults),
// so every warning term names its expiry. Measured 2026-09-15: zero
// such comments across the eight repos, so the guard is latent. ESLint
// 10.10 + unicorn 74 report a term anywhere in a comment (the doc tag
// of that name included), word-bounded — this very comment names none;
// `ignore` is the escape hatch should placeholder prose ever need one.
// `checkDatesOnPullRequests` stays at its default (false): an expiry is
// a clock event outside the pull request — the dependency-review split
// by TIME — and lands on `main`'s push run instead.
/**
 * The entry of unicorn's rule on warning comments, for every block
 * that runs it: such a comment names its expiry, and the date is
 * checked.
 */
export const expiringTodoComments: Linter.RuleEntry = [
  'error',
  { allowWarningComments: false, checkDates: true },
]

// The `confusing-browser-globals` set, inlined: the package is
// unmaintained and would fail the plugin-triage maintenance gate.
const confusingBrowserGlobals: readonly string[] = [
  'addEventListener',
  'blur',
  'close',
  'closed',
  'confirm',
  'defaultStatus',
  'defaultstatus',
  'event',
  'external',
  'find',
  'focus',
  'frameElement',
  'frames',
  'history',
  'innerHeight',
  'innerWidth',
  'length',
  'location',
  'locationbar',
  'menubar',
  'moveBy',
  'moveTo',
  'name',
  'onblur',
  'onerror',
  'onfocus',
  'onload',
  'onresize',
  'onunload',
  'open',
  'opener',
  'opera',
  'outerHeight',
  'outerWidth',
  'pageXOffset',
  'pageYOffset',
  'parent',
  'print',
  'removeEventListener',
  'resizeBy',
  'resizeTo',
  'screen',
  'screenLeft',
  'screenTop',
  'screenX',
  'screenY',
  'scroll',
  'scrollbars',
  'scrollBy',
  'scrollTo',
  'scrollX',
  'scrollY',
  'self',
  'status',
  'statusbar',
  'stop',
  'toolbar',
  'top',
]

// The nodes that carry a signature: the plugin's four function
// contexts, plus the one it leaves out. An abstract method and each
// signature of an overload set are `TSEmptyBodyFunctionExpression`
// nodes, and their block is the contract subclasses and callers read.
const JSDOC_SIGNATURE_CONTEXTS = [
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
  'TSDeclareFunction',
  'TSEmptyBodyFunctionExpression',
]

// Every declaration that has a signature or a type of its own: the
// nodes above, plus the signature-only kinds of a class, an interface
// and a type alias. The `:not()` keeps a class field holding a function
// from being read twice, as the field and as its function.
const JSDOC_DECLARATION_CONTEXTS = [
  ...JSDOC_SIGNATURE_CONTEXTS,
  'ClassDeclaration',
  'PropertyDefinition:not([value.type=/^(Arrow)?FunctionExpression$/])',
  'TSAbstractPropertyDefinition',
  'TSCallSignatureDeclaration',
  'TSConstructSignatureDeclaration',
  'TSMethodSignature',
  'TSPropertySignature',
  'TSTypeAliasDeclaration',
]

// A generic the plugin's `require-template` cannot see: it reads
// classes, interfaces, type aliases and function declarations, and
// `func-style` leaves the family arrow functions, methods and
// function-typed members.
const JSDOC_GENERIC_CONTEXTS = [
  'ArrowFunctionExpression[typeParameters]',
  'FunctionExpression[typeParameters]',
  'TSEmptyBodyFunctionExpression[typeParameters]',
  'TSPropertySignature[typeAnnotation.typeAnnotation.typeParameters]',
]

const jsdocRules: NonNullable<Config['rules']> = {
  // REDUNDANT: the asterisk column is the formatter's. Prettier
  // re-indents every block comment whose lines all start with `*`, one
  // space under the opener (this rule's `innerIndent: 1`), and
  // `require-asterisk-prefix` below reports the line that would keep a
  // block out of its reach: nothing passes `prettier --check` and that
  // rule yet fails this one. A live off, the preset turning it on.
  'jsdoc/check-alignment': 'off',
  // Tags and the first line flush, Markdown sections may indent — the
  // cut Prettier's list layout (a wrapped `-` item at +2, a `1.` item
  // at +3) and typedoc's rendering both need. The DEFAULT stays refused
  // at this site: it forbids any indentation after the asterisk and
  // reported 18 sites on jsdoc 65.2 (api-core 10, melcloud-api 8;
  // re-measured 2026-10-09, identical to 65.0), 15 of them Prettier's
  // own list continuation lines and the other three wrapped tag
  // descriptions `check-line-alignment: 'never'` below already accepts
  // — a doc block would bend to the rule's parsing. Refused in the
  // ledger on 2026-09-29 for one false positive — a nested list whose
  // items carry an inline `{@link}` reset the section indent
  // (gajus/eslint-plugin-jsdoc#1786); jsdoc 65.1.0 anchors the reset to
  // a line-start block tag, and 65.2.4 measures 0 over the eight
  // repositories with the option (2026-10-09). Adds what nothing else
  // owns: a space after every asterisk (`require-asterisk-prefix` tests
  // only the delimiter), a flush first line, indented tag lines beyond
  // `check-line-alignment`'s tags. Known residual the family does
  // not write (0 of 290 files): a list item whose first continuation is
  // an indented code block, then prose at the content column — write
  // fences at the content column, which pass.
  'jsdoc/check-indentation': ['error', { allowIndentedSections: true }],
  // `never`: no column-aligned tag blocks, and a wrapped description
  // continues unindented — the layout of TypeScript's own declarations,
  // and the one a new parameter never re-aligns. What follows the
  // asterisk is the plugin's: Prettier re-indents the asterisk column
  // and nothing after it. `tags` is the rule's eight defaults plus the
  // three tags the table holds to a description (`throws`, `yields`,
  // `next`), which the default leaves with padded columns unreported.
  // Whitespace fixer, determinate.
  'jsdoc/check-line-alignment': [
    'error',
    'never',
    {
      tags: [
        'param',
        'arg',
        'argument',
        'property',
        'prop',
        'returns',
        'return',
        'template',
        'throws',
        'yields',
        'next',
      ],
    },
  ],
  // No fixer, on purpose: `enableFixer` is one flag for two fixers.
  // Reordering `@param` tags that already carry the signature's names
  // is determined — one arrangement is right, and each description
  // travels with its tag. Removing a duplicate is not: a second
  // `@param` whose name is taken is a stale copy or a mistyped name for
  // another parameter, and the fixer settles it by deleting the later
  // tag with whatever a human wrote there (reproduced 2026-11-20: the
  // description meant for `count` is gone, a bare `@param count` in
  // its place). No option separates the two, so both stay reports, as
  // the orphan and the mismatch already were (`extraParams`,
  // `badParamNames`: "delete this doc" or "you forgot the parameter",
  // the doc or the signature is wrong). The plugin offers its
  // suggestions in the editor regardless, where a judgment call belongs.
  'jsdoc/check-param-names': 'error',
  // OWNED by `check-tag-names` under `typed`, like the three
  // `require-property*` rules below: `@property`, and the `@typedef`
  // and `@namespace` that call for it, are forbidden outright — the
  // type lives in TypeScript — so each of the four speaks only of a
  // tag the owner says to delete, and what they ask for is that tag
  // repaired. Live offs, the preset turning them on.
  'jsdoc/check-property-names': 'off',
  // `typed` is the preset's: TypeScript states types, access and
  // inheritance, and a tag restating them drifts. The removal fixer is
  // withheld: a redundant tag either repeats a keyword or claims what
  // the code lacks, typedoc honours `@private`, `@protected` and
  // `@readonly`, so deleting one changes what is published, and a tag
  // carrying text loses its name while the text is re-attached to the
  // tag above it (reproduced 2026-11-20). The synonym renames keep
  // their fixer (`@return`, `@arg`): there the error names its
  // correction.
  'jsdoc/check-tag-names': ['error', { enableFixer: false, typed: true }],
  'jsdoc/check-template-names': 'error',
  // THE TRAP: the rule's fixer deletes whatever follows a modifier tag
  // (`@internal`, `@override`, `@readonly`, the access tags), and it
  // has no switch. The report is right — a modifier takes no content,
  // TSDoc discards it and typedoc appends it to the block above — but
  // the correction is to move the text into the description, which an
  // unattended `--fix` does not do. Kept at the preset's default, with
  // no `tags` added: a wider list would be a wider deletion.
  'jsdoc/empty-tags': 'error',
  // `@category` is a taxonomy label, not prose: it legitimately shares
  // its words with what it groups, and the plugin reads the label's
  // first word as the tag's name and judges the rest as a description.
  // `excludedTags` exists for this tag; every description and every
  // other tag stays judged.
  'jsdoc/informative-docs': ['error', { excludedTags: ['category'] }],
  // Pins the FORM of every block the way `informative-docs` pins its
  // content: a description starts with a capital (of any alphabet), a
  // backtick, a digit or a `{@link …}` reference (the one opener the
  // default pattern refuses, hence the custom regex) and ends in `.`,
  // `?`, `!` or a backtick. `contexts: ['any']` reaches type,
  // interface, enum and member blocks, not only the three function
  // kinds. Every tag that carries prose is held to it, `@throws`
  // included: its house form is a sentence — `@throws A {@link X} when
  // …` — since the brace that used to open it breaks the hover
  // (`no-restricted-syntax` below).
  'jsdoc/match-description': [
    'error',
    {
      contexts: ['any'],
      matchDescription: String.raw`^\n?(?:(?:[\p{Lu}\x60\d_]|\{@)[\s\S]*[.?!\x60]\s*)?$`,
      tags: {
        deprecated: true,
        param: true,
        returns: true,
        template: true,
        throws: true,
        yields: true,
      },
    },
  ],
  // The one name the family declares: a destructured parameter is
  // documented under a name its reader can use. `root0` is the
  // placeholder the `require-param` fixer invents, and typedoc
  // publishes the root of the `@param` tags as the parameter's name.
  // No `replacement`, hence no fixer: the name is the author's.
  'jsdoc/match-name': [
    'error',
    {
      match: [
        {
          disallowName: String.raw`^root\d+(?:\.|$)`,
          message:
            'Name the destructured parameter: `root0` is a placeholder, and typedoc publishes it as the parameter name.',
          tags: ['param'],
        },
      ],
    },
  ],
  // One shape, so a block never changes form when it gains a sentence
  // or a tag, and the rule that knows what a doc block is owns it: the
  // main table turns `unicorn/single-line-block-comment-style` off,
  // whose fixer wrote the starless form. `singleLineTags` is emptied:
  // its defaults (`@type`, `@lends`) are JavaScript typing idioms.
  'jsdoc/multiline-blocks': [
    'error',
    { noSingleLineBlocks: true, singleLineTags: [] },
  ],
  // The default reports a `/***` block only when it carries tags; the
  // option reports every one. A REPORT, not a repair, at the top level:
  // `@stylistic/multiline-comment-style` claims the same comment first
  // under `--fix` and rewrites it into `//` lines (the trap named at
  // its rule site).
  'jsdoc/no-bad-blocks': ['error', { preventAllMultiAsteriskBlocks: true }],
  'jsdoc/no-blank-block-descriptions': 'error',
  // Optionality lives in the signature (`name?:` under
  // exactOptionalPropertyTypes); a `@param [name]` restates it and
  // drifts — the duplication `no-types` refuses for types. Fixable.
  // The signature contexts, not `any`: the rule's other half would
  // then strip the value of a `@default` on an interface property, the
  // one place a default has no initializer to live in.
  'jsdoc/no-defaults': [
    'error',
    { contexts: JSDOC_SIGNATURE_CONTEXTS, noOptionalParamNames: true },
  ],
  // Doc blocks are Markdown: at its default the rule takes an emphasis
  // or a `*` bullet that starts a line for a stray asterisk, and its
  // fixer deletes the marker — the list becomes prose (reproduced
  // 2026-11-20). `allowWhitespace` keeps it on its target, an asterisk
  // glued to the prefix and a `**/` closer.
  'jsdoc/no-multi-asterisks': ['error', { allowWhitespace: true }],
  // Two practices the plugin's own rules cannot hold.
  //
  // A thrown class is named inside the sentence — `@throws A
  // {@link RangeError} when …` — never as the tag's opener: TypeScript
  // reads a brace right after `@throws` as a type, and the hover of the
  // published declaration shows `{` then a stray `@link` tag
  // (language service 6.0.3, 2026-11-21). typedoc renders both forms,
  // which is how the opener lasted.
  //
  // A documented generic names its type parameters. `require-template`
  // holds that on the declarations it reads; the selector extends it to
  // the family's function forms, as one `@template` at least — which
  // one is missing is the author's to see.
  //
  // Node contexts only, and each context string once: the rule keys its
  // handlers by that string, and an `any` context switches it to block
  // iteration, where a node selector no longer matches (measured: the
  // generic entries then report interface members alone).
  'jsdoc/no-restricted-syntax': [
    'error',
    {
      contexts: [
        ...JSDOC_DECLARATION_CONTEXTS.map((context) => ({
          comment: 'JsdocBlock:has(JsdocTag[tag=throws][rawType=/^@/])',
          context,
          message:
            'Name the thrown class inside the sentence (`@throws A {@link X} when …`): TypeScript reads a brace right after `@throws` as a type, and the hover breaks.',
        })),
        ...JSDOC_GENERIC_CONTEXTS.map((context) => ({
          comment: 'JsdocBlock:not(:has(JsdocTag[tag=template]))',
          context,
          message:
            'Describe the type parameters of a documented generic: one `@template Name - role` each.',
        })),
      ],
    },
  ],
  // TypeScript is the type system: a type in a doc block repeats the
  // signature and drifts unseen. The default contexts stop at function
  // bodies, ambient functions and interface methods; the list names
  // every declaration that has a signature, so a `@param {string}` on
  // an abstract method, an overload, a call signature, a function-typed
  // member or alias no longer passes.
  'jsdoc/no-types': ['error', { contexts: JSDOC_DECLARATION_CONTEXTS }],
  // TSDoc has one hyperlink syntax, `{@link}`, and typedoc prints the
  // Markdown and bare forms of a `@see` as text. The fixer is withheld:
  // it writes the pipe glued to its target (`{@link url|label}`), and
  // typedoc reads a URL up to the first whitespace — write it by hand
  // with spaces around the pipe. `wrapBareUrls` holds the unlabelled
  // URL to the same form.
  'jsdoc/normalize-see-links': [
    'error',
    { enableFixer: false, wrapBareUrls: true },
  ],
  // The house style keeps the `*` line prefix (the main table turns
  // `unicorn/no-asterisk-prefix-in-documentation-comments`, its
  // mutually exclusive twin, off as owned by this rule). It is also
  // what keeps a block under the formatter: Prettier re-indents only a
  // comment whose every line starts with `*`. Fixable.
  'jsdoc/require-asterisk-prefix': ['error', 'always'],
  // Every documented surface carries prose: the default contexts are
  // the three function kinds, so a tags-only block on a class, a type
  // or a member passed. It also owns the empty block, which is a block
  // without a description (`no-blank-blocks`, in the ledger).
  'jsdoc/require-description': ['error', { contexts: ['any'] }],
  // When a file overview exists it is the only one and it leads the
  // file: a `@packageDocumentation` block written after the first
  // import is no longer the file's comment, and typedoc drops it
  // without a word. The rule's default is not taken — `@file` is JSDoc
  // vocabulary, and an overview demanded of every module restates the
  // block of its main export.
  'jsdoc/require-file-overview': [
    'error',
    {
      tags: {
        packageDocumentation: {
          initialCommentsOnly: true,
          preventDuplicates: true,
        },
      },
    },
  ],
  // `@template T - desc` uniformly; `property` is forbidden outright by
  // `check-tag-names`, so it is not listed.
  'jsdoc/require-hyphen-before-param-description': [
    'error',
    'always',
    { tags: { template: 'always' } },
  ],
  // Adopted over an absent domain like every other
  // `require-*-description`: no `@next` tag exists in the family, and
  // the day one does it carries prose.
  'jsdoc/require-next-description': 'error',
  // The signature contexts, so the block of an abstract method or of an
  // overload is held to its parameters too. No fixer: a missing
  // `@param` does not determine its correction — the fixer invents the
  // name of a destructured parameter (`root0`, which `match-name`
  // above refuses), and each stub it writes leaves
  // `require-param-description` red.
  'jsdoc/require-param': [
    'error',
    { contexts: JSDOC_SIGNATURE_CONTEXTS, enableFixer: false },
  ],
  // `any`, as on `require-description`: a `@param` or a `@returns` with
  // nothing after it is a stub wherever its block stands — on a type
  // alias, an interface member or an abstract method too.
  'jsdoc/require-param-description': ['error', { contexts: ['any'] }],
  // 65.5 gives it a fixer no option withholds: a nameless tag takes the
  // name of the parameter at its position, and only in a block with one
  // tag per plain-identifier parameter. Where the position misnames it —
  // tags out of signature order — the fix leaves a duplicate, which
  // `check-param-names` reports: the wrong guess cannot pass in silence.
  'jsdoc/require-param-name': ['error', { contexts: ['any'] }],
  'jsdoc/require-property': 'off',
  'jsdoc/require-property-description': 'off',
  'jsdoc/require-property-name': 'off',
  'jsdoc/require-rejects': 'error',
  // A `@returns` the body contradicts, `async` functions and generators
  // included: the defaults skip both, and most of the family's API is
  // `async`. What a `Promise<void>` settles on belongs in the
  // description; a generator's stream is `@yields`, so its `@returns`
  // is its return value, checked like any other.
  'jsdoc/require-returns-check': [
    'error',
    { exemptAsync: false, exemptGenerators: false },
  ],
  'jsdoc/require-returns-description': ['error', { contexts: ['any'] }],
  // One `@template` per type parameter, so `require-template-description`
  // cannot be satisfied by one description shared across two.
  'jsdoc/require-template': ['error', { requireSeparateTemplates: true }],
  'jsdoc/require-template-description': 'error',
  // `publicOnly` (jsdoc 65.7, off by default) would ask for `@throws`
  // on exports alone. A doc block that is written is held whole
  // wherever it sits: one that leaves out what its function throws
  // misinforms a reader of an internal helper as much as one of an
  // export, and presence (`require-jsdoc`) is the one rule of the table
  // that reads the publication.
  'jsdoc/require-throws': 'error',
  'jsdoc/require-throws-description': 'error',
  // The truth half of `require-next-description`: a `@next` on a
  // generator that never reads what `next()` sends is reported, the way
  // a `@yields` without a `yield` is. No obligation to write one.
  'jsdoc/require-yields-check': ['error', { next: true }],
  'jsdoc/require-yields-description': 'error',
  'jsdoc/sort-tags': 'error',
  // `never`, the compact layout of TypeScript's own declarations: the
  // `@` already delimits a tag. The two options close what the default
  // leaves open — a block without tags ending on blank lines, and runs
  // of blank lines inside a description, which Markdown reads as one.
  // Both fixers only remove blank lines.
  'jsdoc/tag-lines': [
    'error',
    'never',
    { maxBlockLines: 1, startLinesWithNoTags: 0 },
  ],
}

// Presence is the publication's. A library's export is a contract read
// without its source — the typedoc site, the emitted `.d.ts`, a
// consumer's hover — so each declaration a module exports and each
// public callable member carries its own block, attached. typedoc asks
// the same of what an entry point reaches, but it answers a lost class
// or member block with the text of the interface or the base class
// (two published classes read their interface's description that way,
// 2026-11-20), and it never sees a module's own exports. An app
// publishes nothing: its comments are `//` notes stating intent or a
// constraint the code cannot show, and a block it does write is held
// to the whole table above.
//
// `publicOnly` leaves unexported code to those notes. Data properties
// stay out (a wire field names itself, the typedoc base's verdict); a
// const's same-name value type shares its symbol, hence its block. An
// override is not exempt: an inherited text can be false, and
// `@inheritDoc` states a true inheritance. An explicit constructor does
// something (`no-useless-constructor`), so it is described. No fixer:
// the report has two corrections the tool cannot tell apart — write
// the prose, or move back a block that exists — and its output is an
// empty block.
const publishedPresence: Linter.RuleEntry = [
  'error',
  {
    contexts: [
      'TSInterfaceDeclaration',
      'TSInterfaceDeclaration > TSInterfaceBody > TSPropertySignature[typeAnnotation.typeAnnotation.type="TSFunctionType"]',
      'TSTypeAliasDeclaration:not([typeAnnotation.type="TSIndexedAccessType"][typeAnnotation.objectType.type="TSTypeQuery"][typeAnnotation.indexType.operator="keyof"])',
      'ExportNamedDeclaration > VariableDeclaration:not([declarations.0.init.type=/^(ArrowFunction|Function|Class)Expression$/])',
    ],
    enableFixer: false,
    exemptEmptyConstructors: false,
    publicOnly: true,
    require: {
      ArrowFunctionExpression: true,
      ClassDeclaration: true,
      ClassExpression: true,
      FunctionDeclaration: true,
      FunctionExpression: true,
      MethodDefinition: true,
    },
  },
]

// The table plus the one rule the two presets set apart. A live off in
// an app: the preset turns the rule on for function declarations, the
// one form `func-style` forbids.
const presenceRules = (isPublished: boolean): NonNullable<Config['rules']> => ({
  ...jsdocRules,
  'jsdoc/require-jsdoc': isPublished ? publishedPresence : 'off',
})

// One jsdoc policy for the family; each repo names the files that
// carry API documentation, and each preset says whether those files
// are published (the presence rule above).
//
// The settings. `template: 'template'`: JSDoc's `@template` stays the
// family's type-parameter tag, though `flat/recommended-tsdoc` prefers
// TSDoc's `@typeParam` since jsdoc 65.9. It is the one spelling every
// reader of a block understands: TypeScript's language service shows a
// `@template` description on the type parameter's hover and ignores a
// `@typeParam` (measured on 6.0.3, 2026-12-20), typedoc reads both,
// and the table's rules check only it — `match-description` takes the
// name off a `@template` before testing its description, and
// `require-template-description` reads `tag=template` alone. `rejects:
// 'throws'`: TSDoc and typedoc have one tag for an error surfacing from
// a call, awaited or not. `defaultValue: 'default'`: `no-defaults`
// reads `@default` and JSDoc's lowercase `@defaultvalue`, never TSDoc's
// `@defaultValue`, which the plugin's TypeScript table admits since
// jsdoc 65.8.6; the entry renames it to a spelling that rule checks.
// `structuredTags`: with `@param` and `@returns` (`no-types`), these are
// every tag of the family's vocabulary that takes a JSDoc type, and none
// may: `valid-types` then reports `@throws {TypeError}`, which typedoc
// drops from the published text. `ignoreReplacesDocs: false`: at the
// default one `@ignore` exempts a block from the whole require family,
// silently, where `@internal` and `@hidden` exempt it from nothing.
/**
 * The jsdoc block of a preset: the family table over the files a
 * repository names.
 * @param files - The globs of the files that carry API documentation.
 * @param options - What the preset knows of those files.
 * @param options.isPublished - Whether their exports are a published
 * contract, which is what makes a doc block mandatory on each.
 * @returns The config block.
 */
export const jsdocBlock = (
  files: string[],
  { isPublished }: { readonly isPublished: boolean },
): Config => ({
  ...jsdoc({
    config: 'flat/recommended-tsdoc-error',
    rules: presenceRules(isPublished),
    settings: {
      ignoreReplacesDocs: false,
      structuredTags: {
        template: {
          name: 'namepath-referencing',
          required: ['name'],
          type: false,
        },
        throws: { type: false },
        yields: { type: false },
      },
      tagNamePreference: {
        defaultValue: 'default',
        rejects: 'throws',
        template: 'template',
      },
    },
  }),
  files,
})

// Class-member order shared by both families; the Homey preset splices
// its lifecycle groups after the constructor.
/**
 * The head of the class-member order both families share: the fields,
 * static first and public before private, then the constructor.
 */
export const sharedClassGroups: (string | string[])[] = [
  'index-signature',
  'static-decorated-property',
  'static-property',
  'static-accessor-property',
  ['static-get-method', 'static-set-method'],
  'protected-static-decorated-property',
  'protected-static-property',
  'protected-static-accessor-property',
  ['protected-static-get-method', 'protected-static-set-method'],
  'private-static-decorated-property',
  'private-static-property',
  'private-static-accessor-property',
  ['private-static-get-method', 'private-static-set-method'],
  'static-block',
  'declare-property',
  'abstract-property',
  'abstract-accessor-property',
  ['abstract-get-method', 'abstract-set-method'],
  'decorated-property',
  'property',
  'accessor-property',
  ['get-method', 'set-method'],
  'protected-decorated-property',
  'protected-property',
  'protected-accessor-property',
  ['protected-get-method', 'protected-set-method'],
  'private-decorated-property',
  'private-property',
  'private-accessor-property',
  ['private-get-method', 'private-set-method'],
  'constructor',
]

/**
 * The rest of the shared class-member order: the methods, static first
 * and public before private.
 */
export const sharedClassGroupsTail: (string | string[])[] = [
  'static-decorated-method',
  'static-function-property',
  'static-method',
  'protected-static-decorated-method',
  'protected-static-function-property',
  'protected-static-method',
  'private-static-decorated-method',
  'private-static-function-property',
  'private-static-method',
  'abstract-method',
  'decorated-method',
  'function-property',
  'method',
  'protected-decorated-method',
  'protected-function-property',
  'protected-method',
  'private-decorated-method',
  'private-function-property',
  'private-method',
  'unknown',
]

// The boolean naming entry: semantic prefixes make intent obvious at
// the call site. The optional filter lets a family exclude a name whose
// type merely includes a boolean sentinel.
const booleanNamingEntry = (filter?: {
  match: boolean
  regex: string
}): Record<string, unknown> => ({
  ...(filter !== undefined && { filter }),
  format: ['PascalCase'],
  prefix: [
    'are',
    'can',
    'did',
    'has',
    'have',
    'is',
    'requires',
    'should',
    'was',
    'were',
    'will',
  ],
  selector: ['variable', 'parameter', 'classProperty'],
  types: ['boolean'],
})

/**
 * What a preset or a repository adds to the strict core of the naming
 * convention.
 */
export interface NamingConventionOptions {
  readonly booleanFilter?: { match: boolean; regex: string }
  readonly extraEntries?: readonly unknown[]
  // Formats accepted on object/type properties. The strict core keeps
  // camelCase; the tests override widens it (doubles mirror wire
  // payloads and key mocks by module-export names).
  readonly propertyFormats?: readonly string[]
}

const namingConventionHead: unknown[] = [
  {
    format: ['camelCase'],
    leadingUnderscore: 'forbid',
    selector: 'default',
    trailingUnderscore: 'forbid',
  },
  // PascalCase: `as const` enum-like objects. UPPER_CASE: scalar
  // constants.
  { format: ['camelCase', 'PascalCase', 'UPPER_CASE'], selector: 'variable' },
  // Destructured — external shapes (API responses, libs) are not ours.
  { format: null, modifiers: ['destructured'], selector: 'variable' },
]

const namingConventionMiddle: unknown[] = [
  // Unused parameters must wear the underscore; used ones must not.
  {
    format: ['camelCase'],
    leadingUnderscore: 'require',
    modifiers: ['unused'],
    selector: 'parameter',
  },
  { format: ['camelCase'], leadingUnderscore: 'forbid', selector: 'parameter' },
  {
    format: ['camelCase'],
    selector: ['function', 'classMethod', 'objectLiteralMethod', 'typeMethod'],
  },
]

const namingConventionTail = (
  propertyFormats: readonly string[],
): unknown[] => [
  // Strict core: properties are camelCase; wire and platform
  // vocabularies opt out upstream through scoped entries (the Homey
  // capability entry, each repo's wire entries) — never here.
  {
    format: [...propertyFormats],
    selector: ['objectLiteralProperty', 'typeProperty'],
  },
  // Quoted keys ('Content-Type', '@scope/pkg') — skip entirely.
  {
    format: null,
    modifiers: ['requiresQuotes'],
    selector: ['objectLiteralProperty', 'typeProperty'],
  },
  { format: ['camelCase', 'PascalCase'], selector: 'import' },
  { format: ['PascalCase'], selector: 'typeLike' },
  // T-prefix: T, TKey, TValue — universal TS convention.
  { format: ['PascalCase'], prefix: ['T'], selector: 'typeParameter' },
]

// The family-wide naming policy; families splice their wire-protocol
// vocabularies through `extraEntries`.
const namingConventionEntries = ({
  booleanFilter,
  extraEntries = [],
  propertyFormats = ['camelCase'],
}: NamingConventionOptions): unknown[] => [
  ...namingConventionHead,
  booleanNamingEntry(booleanFilter),
  ...namingConventionMiddle,
  ...extraEntries,
  ...namingConventionTail(propertyFormats),
]

// Narrowing where a wire vocabulary applies means re-stating the whole
// option array, which replaces rather than merges — so a consumer that
// scoped it by hand would carry its own copy of the family policy, the
// shape that drifts. The preset emits the scoped block instead: the
// caller names its files, never the policy.
/**
 * The block that admits a wire vocabulary on the files that speak it:
 * the whole naming policy, restated with the vocabulary's entries.
 * @param files - The globs the vocabulary is allowed on.
 * @param naming - The naming options that carry the wire entries.
 * @returns The config block.
 */
export const wireNamingBlock = (
  files: readonly string[],
  naming: NamingConventionOptions,
): Config => ({
  files: [...files],
  rules: {
    '@typescript-eslint/naming-convention': [
      'error',
      ...namingConventionEntries(naming),
    ],
  },
})

// The tests override: same per-repo naming options, properties
// widened — test doubles mirror wire payloads verbatim and key module
// mocks by their PascalCase export names.
/**
 * The naming convention of the test block: a repository's own options,
 * with the property formats widened.
 * @param naming - The repository's naming options.
 * @returns The rule entry, under its rule id.
 */
export const testNamingRules = (
  naming: NamingConventionOptions,
): NonNullable<Config['rules']> => ({
  '@typescript-eslint/naming-convention': [
    'error',
    ...namingConventionEntries({
      ...naming,
      propertyFormats: ['camelCase', 'PascalCase', 'snake_case', 'UPPER_CASE'],
    }),
  ],
})

/**
 * The knobs a preset hands to {@link sharedMainRules}, each one a
 * measured difference between the two families or between two
 * repositories.
 */
interface SharedMainRulesOptions {
  // The files of the repository that something other than one of its
  // modules loads by its path, beyond the family's conventions
  // (`loadedByPathGlob`): what a library publishes, what the platform
  // loads in an app.
  readonly entryPointFiles: readonly string[]
  readonly extraneous: {
    readonly devDependencies: readonly string[]
    readonly includeTypes?: boolean
  }
  readonly naming: NamingConventionOptions
  // Import sources kept in namespace form — a dependency's documented
  // consumption, never a convenience — as
  // `import-x/avoid-namespace-import`'s `allowList` takes them (exact
  // specifiers).
  readonly namespaceImportAllow?: readonly string[]
  readonly templateExpressionAllow?: readonly TemplateExpressionAllowEntry[]
  readonly unassignedImportAllow?: readonly string[]
}

// The static mass of the main type-checked rule set both families
// share verbatim — a table, split from the option-driven entries the
// factory below merges in.
const staticMainRules: NonNullable<Config['rules']> = {
  // The naming doctrine, mechanised — anything of our own naming gets
  // renamed, not excused (CLAUDE.md) — so a directive that disables
  // `naming-convention` is itself the report; a wire vocabulary enters
  // through a scoped entry, never through a comment.
  '@eslint-community/eslint-comments/no-restricted-disable': [
    'error',
    ...restrictedDisables,
  ],
  // Owned by `unicorn/no-abusive-eslint-disable`: both report a
  // directive that names no rule, on all three directive forms (double
  // report measured 2026-09-27).
  '@eslint-community/eslint-comments/no-unlimited-disable': 'off',
  // Owned by `linterOptions.reportUnusedDisableDirectives: 'error'`,
  // which reaches `eslint-enable` too.
  '@eslint-community/eslint-comments/no-unused-enable': 'off',
  // An `/* eslint rule: "off" */` comment configures a rule from inside
  // the file it judges. It is no directive, so the restriction above
  // never sees it: measured 2026-12-23, one switched a floor rule off
  // in a floor file and another the naming rule, with no report at
  // all. The four directive forms are the comments ESLint obeys here;
  // `global`, `exported` and `eslint-env` go with the fifth, typed ESM
  // sources having no use for them. No site in the family that day.
  '@eslint-community/eslint-comments/no-use': [
    'error',
    {
      allow: [
        'eslint-disable',
        'eslint-disable-line',
        'eslint-disable-next-line',
        'eslint-enable',
      ],
    },
  ],
  // Every directive says why, `eslint-enable` included (the default
  // `ignore: []`): of the 48 directives across the eight repositories,
  // the eight undescribed enables got their description with the 7.0.0
  // adoptions (measured 2026-09-28).
  '@eslint-community/eslint-comments/require-description': 'error',
  // The two rules @stylistic 6 adds are the JSX idiom Prettier does not
  // write: `<Field disabled />` for `disabled={true}`, `<>…</>` for a
  // fragment that carries no attribute. Latent guards on the footing of
  // `perfectionist/sort-jsx-props` below: no JSX file exists across the
  // eight repositories and neither tsconfig base sets `jsx`, but the TS
  // blocks' globs reach `**/*.tsx`, so the shorthand is the default
  // from a JSX surface's first commit. Each fixer removes what the
  // error names and nothing else.
  '@stylistic/jsx-shorthand-boolean': 'error',
  '@stylistic/jsx-shorthand-fragment': 'error',
  // Comments are the one prose Prettier never wraps, so the house's 80
  // columns reach them through this rule, as they reach YAML through
  // `yml/max-len`: eslint-config-prettier lists it as a special rule
  // for exactly what the printer cannot break. It has no comments-only
  // mode, so `code` sits at the largest safe integer and every code
  // line stays Prettier's, whose printer owns code layout. Two lines
  // cannot wrap, both external constraints: a URL, and vitest's
  // per-file environment pragma, whose JSON the runner reads from one
  // line. A long `eslint-disable-next-line` description wraps in block
  // form, which ESLint reads across lines (only `eslint-disable-line`
  // must hold one). Refused on 2026-09-15 for its cost (195 lines then,
  // 224 over the eight repositories on 2026-11-20), a reason the family
  // no longer takes: a rule holds the convention, and the code follows.
  '@stylistic/max-len': [
    'error',
    {
      code: Number.MAX_SAFE_INTEGER,
      comments: 80,
      ignorePattern: String.raw`^\s*// @vitest-environment-options `,
      ignoreUrls: true,
    },
  ],
  // `checkJSDoc` stays at its default (false): it would rewrite `/** */`
  // blocks into line comments, which the jsdoc plugin and typedoc
  // cannot read. THE TRAP: what counts as a doc block here is this
  // rule's own reading, not the jsdoc plugin's. A malformed one — a
  // `/***` opener — is a plain block comment to it, and its fixer,
  // which runs first, rewrites the block into `//` lines: the jsdoc
  // fixers never see it, and what was documentation is a comment. Such
  // a block is repaired by hand, from the jsdoc plugin's report.
  '@stylistic/multiline-comment-style': [
    'error',
    'separate-lines',
    { checkExclamation: true },
  ],
  // Deliberate override of a config-prettier "special rule": safe with
  // `avoidEscape`.
  '@stylistic/quotes': [
    'error',
    'single',
    { allowTemplateLiterals: 'never', avoidEscape: true },
  ],
  '@stylistic/spaced-comment': [
    'error',
    'always',
    { block: { balanced: true } },
  ],
  // `ignoreAccessors` (typescript-eslint 8.74): a getter and its setter
  // are no overloads, accessors cannot be overloaded. Their adjacency is
  // `grouped-accessor-pairs`' (below, with `enforceForTSTypes`), which
  // reports a split pair in a class or an interface once, where this
  // rule reported it a second time under the overload message.
  '@typescript-eslint/adjacent-overload-signatures': [
    'error',
    { ignoreAccessors: true },
  ],
  '@typescript-eslint/class-methods-use-this': 'error',
  '@typescript-eslint/consistent-type-assertions': [
    'error',
    {
      arrayLiteralTypeAssertions: 'never',
      assertionStyle: 'as',
      objectLiteralTypeAssertions: 'never',
    },
  ],
  '@typescript-eslint/consistent-type-exports': [
    'error',
    { fixMixedExportsWithInlineTypeSpecifier: true },
  ],
  '@typescript-eslint/consistent-type-imports': [
    'error',
    { fixStyle: 'inline-type-imports' },
  ],
  '@typescript-eslint/default-param-last': 'error',
  '@typescript-eslint/explicit-function-return-type': 'error',
  '@typescript-eslint/explicit-member-accessibility': 'error',
  '@typescript-eslint/max-params': 'error',
  '@typescript-eslint/method-signature-style': 'error',
  '@typescript-eslint/no-base-to-string': ['error', { checkUnknown: true }],
  '@typescript-eslint/no-floating-promises': [
    'error',
    {
      checkThenables: true,
      // `no-void` bans the `void promise` escape; demand await/.catch.
      ignoreVoid: false,
    },
  ],
  '@typescript-eslint/no-import-type-side-effects': 'error',
  // 0, 1 and 2 read without a name (an origin, a step, a pair or a
  // half): the numbers Checkstyle's and detekt's `MagicNumber` let
  // through by default, their -1 apart.
  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      enforceConst: true,
      ignore: [0, 1, 2],
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreReadonlyClassProperties: true,
      ignoreTypeIndexes: true,
    },
  ],
  // 8.69: a conditional over a union that MAY hold a promise is as
  // wrong as one that always does — `all` flags every such union.
  '@typescript-eslint/no-misused-promises': [
    'error',
    {
      checksConditionals: { flagUnions: 'all' },
      checksSpreads: true,
      checksVoidReturn: true,
    },
  ],
  // `unicorn/prefer-temporal` owns the VALUE half (`new Date()`,
  // `Date.now()`); the type position is its complement, unowned until
  // now — a `Date` parameter or field invites the value back in. Zero
  // sites in linted sources, eight in melcloud-api's ignored `scripts/`
  // (2026-09-27).
  '@typescript-eslint/no-restricted-types': [
    'error',
    {
      types: {
        Date: {
          message:
            'Time is Temporal here (unicorn/prefer-temporal, src/temporal.ts): take a Temporal type or an ISO string.',
        },
      },
    },
  ],
  '@typescript-eslint/no-shadow': [
    'error',
    // `allow` covers deliberate polyfill re-exports (Temporal, Intl).
    { allow: ['Intl', 'Temporal'], builtinGlobals: true, hoist: 'all' },
  ],
  '@typescript-eslint/no-unnecessary-condition': [
    'error',
    { checkTypePredicates: true },
  ],
  // Ambient namespace residue (`Ns.X` written inside `namespace Ns`),
  // which TypeScript accepts and the family never writes: a latent
  // guard at zero sites (2026-09-27).
  '@typescript-eslint/no-unnecessary-qualifier': 'error',
  '@typescript-eslint/no-unnecessary-type-assertion': [
    'error',
    { checkLiteralConstAssertions: true },
  ],
  '@typescript-eslint/no-unsafe-type-assertion': 'error',
  '@typescript-eslint/no-unused-private-class-members': 'error',
  '@typescript-eslint/no-unused-vars': [
    'error',
    { enableAutofixRemoval: { imports: true } },
  ],
  '@typescript-eslint/no-useless-empty-export': 'error',
  '@typescript-eslint/only-throw-error': [
    'error',
    { allowThrowingAny: false, allowThrowingUnknown: false },
  ],
  // Assignment and renamed-property enforcement breeds unreadable
  // destructuring.
  '@typescript-eslint/prefer-destructuring': [
    'error',
    {
      AssignmentExpression: { array: false, object: false },
      VariableDeclarator: { array: true, object: true },
    },
    {
      enforceForDeclarationWithTypeAnnotation: true,
      enforceForRenamedProperties: false,
    },
  ],
  // Under `erasableSyntaxOnly` only a `declare enum` can exist, and a
  // declared enum mirrors an external vocabulary whose numbering is a
  // fact — an implicit member is a guess about it. It also keeps
  // `perfectionist/sort-enums` armed, which REFUSES to sort an enum
  // holding an implicit member, so the sort verdict would lapse in
  // silence. Zero sites (2026-09-27).
  '@typescript-eslint/prefer-enum-initializers': 'error',
  '@typescript-eslint/prefer-readonly': 'error',
  '@typescript-eslint/promise-function-async': 'error',
  '@typescript-eslint/require-array-sort-compare': 'error',
  // Stricter than the strict preset's 'error-handling-correctness-only'.
  '@typescript-eslint/return-await': ['error', 'in-try-catch'],
  // `allowEnum` (typescript-eslint 8.76) stays at its default, off: an
  // enum in a condition is true or false by its member's value, the `0`
  // of a numeric enum's first member and the `''` of a string one
  // falsy, the implicit conversion the rule exists to refuse.
  '@typescript-eslint/strict-boolean-expressions': [
    'error',
    { allowNullableObject: false, allowNumber: false, allowString: false },
  ],
  '@typescript-eslint/strict-void-return': 'error',
  '@typescript-eslint/switch-exhaustiveness-check': [
    'error',
    {
      allowDefaultCaseForExhaustiveSwitch: false,
      considerDefaultExhaustiveForUnions: false,
      requireDefaultForNonUnion: true,
    },
  ],
  // Every legitimate need is expressed in tsconfig (`types`, `lib`); a
  // directive is an import channel none of the import machinery sees.
  '@typescript-eslint/triple-slash-reference': [
    'error',
    { lib: 'never', types: 'never' },
  ],
  // `enforceForTSTypes`: the set-without-get check reaches interfaces
  // and type literals too. `getWithoutSet` stays off — a read-only
  // getter is a deliberate shape.
  'accessor-pairs': ['error', { enforceForTSTypes: true }],
  'array-callback-return': ['error', { checkForEach: true }],
  'arrow-body-style': 'error',
  // The `//` twin of `jsdoc/match-description`'s capital-or-backtick
  // opener. `ignoreConsecutiveComments` is the rule's documented pairing
  // for prose wrapped over consecutive lines under
  // `multiline-comment-style: separate-lines`: only the first line of a
  // group opens a sentence. 32 sites family-wide (2026-09-27), every one
  // an identifier to backtick — and the FIXER IS UNSAFE on identifiers
  // (it would write `Unicorn 76`), so an adoption is fixed BY HAND before
  // `lint:fix` runs; the rule has no switch to withhold its fixer, which
  // is why this reason names the trap. No `ignorePattern`.
  'capitalized-comments': [
    'error',
    'always',
    { ignoreConsecutiveComments: true },
  ],
  // McCabe's bound, the default of Sonar's S1541, where ESLint's is 20.
  // The family's Sonar profile leaves S1541 inactive, so this rule is
  // the bound's one holder.
  complexity: ['error', { max: 10 }],
  // Deliberate override of a config-prettier "special rule": the
  // default (all statements braced) never conflicts with Prettier.
  curly: 'error',
  'default-case-last': 'error',
  eqeqeq: 'error',
  // A named function expression whose name differs from its binding is
  // a misleading name the naming convention cannot see; the domain is
  // the generator and decorator expressions the arrow style cannot
  // absorb.
  'func-name-matching': [
    'error',
    'always',
    { considerPropertyDescriptor: true },
  ],
  // `as-needed`: a name only where ES2015 inference gives none, so no
  // function expression reaches a stack trace anonymous.
  'func-names': ['error', 'as-needed'],
  'func-style': 'error',
  // Completes `accessor-pairs`: a pair sits together, getter first, in
  // classes, object literals and (`enforceForTSTypes`) interfaces.
  // `perfectionist/sort-classes` keeps a pair adjacent and is stable
  // between its two members, so the two rules never fight.
  'grouped-accessor-pairs': [
    'error',
    'getBeforeSet',
    { enforceForTSTypes: true },
  ],
  'guard-for-in': 'error',
  'id-length': 'error',
  // 4.18: `export *` publishes whatever a module happens to export, so a
  // name added there joins the public surface unreviewed and a consumer
  // cannot see what it imports; the family's barrels name every
  // re-export (zero `export *` over the eight repositories, 2026-11-09)
  // and this is the guard that keeps it so. `export type *` is erased
  // and exempt.
  'import-x/avoid-re-export-all': 'error',
  'import-x/first': 'error',
  'import-x/newline-after-import': 'error',
  'import-x/no-absolute-path': 'error',
  // Tighter than upstream (`allowCallExpression` defaults to true) and
  // load-bearing for config files: see `configTsBlock` for the
  // `isolatedDeclarations` derivation this tightening enforces.
  'import-x/no-anonymous-default-export': [
    'error',
    { allowCallExpression: false },
  ],
  // `module.exports` and `exports.x` in a file that imports nothing —
  // the residue `no-import-module-exports` (needs an import in the file)
  // and `@typescript-eslint/no-require-imports` (the `require` half)
  // leave. `unicorn/prefer-module` is inert on it here: the family
  // declares no Node globals, so `module` is an unknown identifier to
  // it. Zero sites (2026-09-27).
  'import-x/no-commonjs': 'error',
  // 4.19's `includeTypes` stays off, on what a cycle is: an
  // evaluation-order hazard, a binding read before its module has run.
  // An erased import evaluates nothing, so a cycle that needs one is no
  // cycle at run time, and two modules whose types describe each other
  // are how a graph of types is written. Biome's and oxlint's cycle
  // rules leave type-only imports out by default for the same reason.
  'import-x/no-cycle': 'error',
  'import-x/no-default-export': 'error',
  // `considerReexports` (4.19) holds a barrel to what the rule already
  // asks of imports: one statement per module, the types apart from the
  // values as its fixer leaves them. Zero sites over the eight
  // repositories (2026-12-04).
  'import-x/no-duplicates': [
    'error',
    { considerReexports: true, 'prefer-inline': true },
  ],
  'import-x/no-dynamic-require': ['error', { esmodule: true }],
  'import-x/no-empty-named-blocks': 'error',
  'import-x/no-import-module-exports': 'error',
  'import-x/no-mutable-exports': 'error',
  'import-x/no-named-as-default': 'error',
  'import-x/no-named-as-default-member': 'error',
  'import-x/no-named-default': 'error',
  'import-x/no-relative-packages': 'error',
  'import-x/no-self-import': 'error',
  // 4.19: a module that imports its own package by name is served what
  // the manifest's `exports` map names, the built copy under `dist`: a
  // second instance of the package beside the source it sits in, and a
  // stale one until the next build. Inert in an app, which declares no
  // `exports`. Zero sites over the eight repositories (2026-12-04).
  'import-x/no-self-package-import': 'error',
  // 4.19's `includeTypes` stays off: a type-only specifier is the
  // compiler's to resolve, TS2307 for a module that is not there and
  // TS1149 for one written in another letter case than its file's
  // (measured 2026-12-04 under TypeScript 7.0 and 6.0).
  'import-x/no-unresolved': ['error', { caseSensitiveStrict: true }],
  'import-x/no-useless-path-segments': 'error',
  'import-x/no-webpack-loader-syntax': 'error',
  'import-x/unambiguous': 'error',
  'max-classes-per-file': 'error',
  // Three levels of blocks, the default of Sonar's S134 (inactive in
  // the family's profile too), where ESLint's is 4.
  'max-depth': ['error', { max: 3 }],
  'max-lines-per-function': 'error',
  // The same three levels for callbacks, Promise executors counted:
  // `max-depth` caps blocks, this caps the callback pyramid, which
  // ESLint's default of 10 lets stand. Off in the test block, where
  // `describe` > `it` > callback > factory nests structurally.
  'max-nested-callbacks': [
    'error',
    { checkConstructorCallCallbacks: true, max: 3 },
  ],
  'max-statements': 'error',
  // Shared rather than app-only: homey-kit's webview sources compile
  // under `lib: DOM` in a library-preset repo, and the other libraries
  // pay nothing (TS2304 there). A blocking native dialog is the wrong
  // surface in a Homey webview; the platform's dialogs are.
  'no-alert': 'error',
  'no-await-in-loop': 'error',
  // A typo guard, not a ban: `&` for `&&`, `|` for `||`, on operators
  // JavaScript rarely needs — and one TypeScript only half covers (`a & b`
  // on booleans is a `number` the compiler refuses in an assignment but
  // accepts in an `if`). Where a bitfield IS the domain (melcloud-api's
  // `EffectiveFlags`), the practice is confinement, not an `allow`: the
  // two operations live in one named module (`classic-flag-bits.ts`),
  // its call sites read `hasFlag(...)`, and the guard still covers every
  // other line (verdict 2026-10-15, the family's directive audit).
  'no-bitwise': 'error',
  // `arguments.callee`/`.caller` throw under ESM strict mode and
  // TypeScript declares them; `prefer-rest-params` skips non-computed
  // members of `arguments`, so the defect was unowned.
  'no-caller': 'error',
  'no-cond-assign': ['error', 'always'],
  'no-console': 'error',
  // Through `js.configs.recommended` at its default; the option also
  // reports a relational comparison of two literals.
  'no-constant-binary-expression': [
    'error',
    { checkRelationalComparisons: true },
  ],
  'no-constructor-return': 'error',
  // Dead structure after a `return`; `allowElseIf: false` keeps chains
  // from hiding the same shape. Composes with `unicorn/prefer-ternary`
  // (both accept the ternary form). Fixable, one correction.
  'no-else-return': ['error', { allowElseIf: false }],
  'no-eval': 'error',
  'no-extend-native': 'error',
  'no-extra-bind': 'error',
  'no-extra-boolean-cast': ['error', { enforceForInnerExpressions: true }],
  'no-fallthrough': ['error', { reportUnusedFallthroughComment: true }],
  'no-implicit-coercion': 'error',
  'no-inline-comments': 'error',
  'no-irregular-whitespace': ['error', { skipStrings: false }],
  // `__iterator__` and `__proto__` (`no-proto`) are index-signature
  // residue TypeScript cannot type away — `record['__proto__']` on a
  // `Record<string, unknown>` is a legal string index. Latent guards at
  // zero sites (2026-09-27).
  'no-iterator': 'error',
  'no-labels': 'error',
  'no-lone-blocks': 'error',
  'no-lonely-if': 'error',
  // The core rule, since typescript-eslint 8.64 deprecated its twin: a
  // closure created in a loop over a binding the loop keeps mutating.
  'no-loop-func': 'error',
  'no-multi-assign': 'error',
  'no-multi-str': 'error',
  // Lost verdict re-adopted: unicorn's recommended set turns the core
  // rule off for its twin, and eslint-config-prettier then turns the
  // twin off (it demands parentheses) — measured, both at `off`, nested
  // ternaries unpoliced. The core rule has no formatting content.
  'no-nested-ternary': 'error',
  'no-new': 'error',
  'no-new-func': 'error',
  'no-object-constructor': 'error',
  'no-param-reassign': 'error',
  'no-promise-executor-return': 'error',
  // See `no-iterator`.
  'no-proto': 'error',
  // A module exporting `then` makes its namespace thenable: `await
  // import()` unwraps it and hands back the wrong value. Zero sites
  // (2026-09-27); latent.
  'no-restricted-exports': ['error', { restrictedNamedExports: ['then'] }],
  // Under `lib: DOM` every `window` property is a bare global
  // TypeScript accepts, so a forgotten local reads `name`, `status`,
  // `length`, `event`, `parent`, `top`… with a plausible type. The
  // explicit `globalThis.x` form `unicorn/prefer-global-this` writes
  // passes. Shared for homey-kit's webview sources; the other libraries
  // pay nothing (TS2304).
  'no-restricted-globals': ['error', ...confusingBrowserGlobals],
  'no-return-assign': ['error', 'always'],
  // A `javascript:` URL is string-evaluated code in the webview pages;
  // the literal complement of `unicorn/no-unsafe-dom-html`. Shared for
  // the same reason as `no-alert`.
  'no-script-url': 'error',
  'no-self-compare': 'error',
  'no-sequences': ['error', { allowInParentheses: false }],
  // Not stylistic: `'${x}'` in a quoted string is a forgotten backtick,
  // a bug that is silent at runtime. Its one false positive is a string
  // that quotes a template on purpose, and the family has no disable-free
  // spelling for it — `@stylistic/quotes` runs with `allowTemplateLiterals:
  // 'never'`, so the escaped-hole template literal is written straight
  // back to the quoted form; two homey-kit test sites carry the honest
  // directive (verdict 2026-10-15).
  'no-template-curly-in-string': 'error',
  // `checkConditionalExpressions`: each operand of a `?:` inside a loop
  // condition is checked on its own, not the ternary as one group.
  'no-unmodified-loop-condition': [
    'error',
    { checkConditionalExpressions: true },
  ],
  'no-unneeded-ternary': 'error',
  'no-unreachable-loop': 'error',
  // Owned by `@typescript-eslint/no-unused-private-class-members`.
  'no-unused-private-class-members': 'off',
  // `fn.call(undefined, a)` is a plain call written the long way;
  // `prefer-spread` and `unicorn/prefer-reflect-apply` own the `apply`
  // half only.
  'no-useless-call': 'error',
  'no-useless-computed-key': 'error',
  // `prefer-template` reports concatenation only with a non-literal
  // operand; two literals on one line are its residue.
  'no-useless-concat': 'error',
  'no-useless-rename': 'error',
  'no-useless-return': 'error',
  'no-void': 'error',
  'object-shorthand': 'error',
  'one-var': ['error', 'never'],
  // The arithmetic twin of `unicorn/logical-assignment-operators`
  // (`always`): `x = x + y` → `x += y`. Fixable, one correction; the
  // rule skips targets with side effects.
  'operator-assignment': ['error', 'always'],
  'perfectionist/sort-array-includes': 'error',
  'perfectionist/sort-enums': 'error',
  'perfectionist/sort-export-attributes': 'error',
  'perfectionist/sort-exports': [
    'error',
    {
      groups: [
        'named-type-export',
        'wildcard-type-export',
        'named-value-export',
        'wildcard-value-export',
      ],
      newlinesBetween: 1,
    },
  ],
  'perfectionist/sort-heritage-clauses': 'error',
  'perfectionist/sort-import-attributes': 'error',
  'perfectionist/sort-imports': [
    'error',
    {
      groups: [
        // Side-effect imports carry no specifiers, so only the bare
        // selectors can match them.
        'side-effect',
        { newlinesBetween: 1 },
        'side-effect-style',
        ...buildImportGroup('style'),
        { newlinesBetween: 1 },
        ...buildImportGroup('builtin'),
        { newlinesBetween: 1 },
        ...buildImportGroup('external'),
        ...buildImportGroup('subpath'),
        ...buildImportGroup('internal'),
        { newlinesBetween: 1 },
        ...buildImportGroup('parent'),
        ...buildImportGroup('sibling'),
        ...buildImportGroup('index'),
      ],
    },
  ],
  'perfectionist/sort-interfaces': ['error', typeLikeSortOptions],
  'perfectionist/sort-intersection-types': ['error', typeSortOptions],
  // JSX attributes are the JSX form of the object properties
  // `sort-objects` keeps sorted. Zero `.tsx`/`.jsx` files across the
  // eight repositories (2026-10-09), but the TS blocks' `tsGlobs` reach
  // `**/*.tsx`, so this is a latent guard the way
  // `prefer-rolling-workspace-spec` is: the day a JSX surface appears
  // the order is the default from its first commit rather than a later
  // cleanup. Reads the family `settings.perfectionist` like every
  // perfectionist rule. In no table nor in the ledger until 7.1.0; the
  // skeptic lens read it as a `domain` refusal (no JSX in the family),
  // the doctrine lens as the latent-guard precedent — recorded in
  // CLAUDE.md.
  'perfectionist/sort-jsx-props': 'error',
  'perfectionist/sort-maps': 'error',
  // `sortArrowFunctions` (5.14) stays at its default, off, for what it
  // does and not for what it costs (434 reports over the seven
  // consumers, 2026-11-21). The rule sorts each run of consecutive
  // sortable statements, and every other `const` (a table, a schema, a
  // constant) ends a run: the helpers of two pipelines are pooled in
  // one alphabet where no constant stands between them, and split
  // where one does (melcloud-api `src/facades/home-energy.ts`: the
  // series read and the chart grid, interleaved), so a function is
  // found neither by its place in the flow nor by its name. And its
  // fixer moves a function out of an `eslint-disable`/`eslint-enable`
  // pair: the unattended `--fix` then deletes the pair as unused and
  // rewrites the function the pair protected (reproduced on
  // melcloud-api's `resolved`, left on a `require-await` error).
  'perfectionist/sort-modules': [
    'error',
    {
      groups: [
        'declare-enum',
        ['declare-interface', 'declare-type'],
        'declare-function',
        'declare-class',
        'enum',
        ['interface', 'type'],
        'function',
        'class',
        'export-enum',
        ['export-interface', 'export-type'],
        'export-function',
        'export-class',
        'export-default-interface',
        'export-default-function',
        'export-default-class',
      ],
      newlinesBetween: 1,
      newlinesInside: 1,
    },
  ],
  'perfectionist/sort-named-exports': [
    'error',
    { groups: ['type-export', 'value-export'] },
  ],
  'perfectionist/sort-named-imports': [
    'error',
    { groups: ['type-import', 'value-import'] },
  ],
  'perfectionist/sort-object-types': ['error', typeLikeSortOptions],
  'perfectionist/sort-objects': [
    'error',
    { groups: ['property', 'method'], partitionByComputedKey: true },
  ],
  'perfectionist/sort-sets': 'error',
  'perfectionist/sort-switch-case': 'error',
  'perfectionist/sort-union-types': ['error', typeSortOptions],
  // `allowUnboundThis: false`: a `function` callback is reported even
  // when it mentions `this` — the stance `func-style`,
  // `unicorn/consistent-function-style` and `prefer-short-arrow-method`
  // already take. A callback that needs a dynamic `this` is a hoisted
  // `this`-typed function passed by reference; none exists
  // (2026-09-15). The fixer converts only the semantics-preserving
  // cases.
  'prefer-arrow-callback': ['error', { allowUnboundThis: false }],
  'prefer-exponentiation-operator': 'error',
  'prefer-named-capture-group': 'error',
  'prefer-numeric-literals': 'error',
  'prefer-object-has-own': 'error',
  'prefer-object-spread': 'error',
  'prefer-regex-literals': ['error', { disallowRedundantWrapping: true }],
  'prefer-template': 'error',
  // The parameter-less `catch { throw new X() }` is the one remaining
  // way to sever an error chain silently. Suggestion only; the error
  // classes with a `cause` slot are each repo's vocabulary.
  'preserve-caught-error': ['error', { requireCatchParameter: true }],
  // `always`: the explicit radix on every `parseInt`, `Number.parseInt`
  // included.
  radix: ['error', 'always'],
  // `eslint-plugin-regexp`'s `flat/recommended` (extended by both main
  // blocks) ships six rules at `warn`; the zero-warning policy raises
  // them. The preset's value for this family: its `no-invalid-regexp`
  // catches 10/10 invalid LITERALS that TypeScript and the parser miss
  // (measured 2026-09-27), which is why the three core rules it turns
  // off for its own are accepted.
  'regexp/confusing-quantifier': 'error',
  'regexp/no-empty-alternative': 'error',
  'regexp/no-lazy-ends': 'error',
  'regexp/no-potentially-useless-backreference': 'error',
  // Beyond the preset: a quantified group that can move in a
  // super-linear way — the ReDoS shape `no-super-linear-backtracking`
  // (recommended) does not cover.
  'regexp/no-super-linear-move': 'error',
  // Owned by core `no-useless-escape`, which reports the same escape in
  // the same literal (double report measured 2026-09-27).
  'regexp/no-useless-escape': 'off',
  'regexp/no-useless-flag': 'error',
  'regexp/optimal-lookaround-quantifier': 'error',
  // Core `prefer-named-capture-group` demands the names; these two make
  // the consumers use them — `\k<name>` over `\1`, `$<name>` over `$1`.
  'regexp/prefer-named-backreference': 'error',
  'regexp/prefer-named-replacement': 'error',
  // Pairs with `noUncheckedIndexedAccess`: `match.groups.name` is typed
  // where `match[1]` is `string | undefined` at every site.
  'regexp/prefer-result-array-groups': 'error',
  'require-atomic-updates': 'error',
  'require-unicode-regexp': ['error', { requireFlag: 'v' }],
  'symbol-description': 'error',
  'unicode-bom': 'error',
  // The converse of the boolean naming entry: a predicate prefix
  // promises a boolean, so a name that carries one and holds a count,
  // an un-awaited promise, a tri-state or a factory named after the
  // guard it returns reads as a condition and is not one. `prohibit`
  // runs that check alone, on variables, parameters, functions and
  // methods; it has no fixer. The forward check stays with
  // `@typescript-eslint/naming-convention`, the type-aware owner of
  // boolean variables, parameters and class properties (the same
  // prefixes but `does`): under `always` this rule reports them a
  // second time, renames the local ones to `is…` on every unattended
  // `--fix`, and demands a prefix of every boolean-returning function —
  // and a boolean return makes no predicate. An action answering
  // whether it acted keeps its verb, as the platform's `Set#delete` and
  // `confirm` do (`hideErrorLine`, `homeyConfirm`), and a relation
  // reads as one (`supportsGlow`, `routeMatches`). `checkFields` stays
  // at `never`: a zod shape keys a schema by the boolean it validates
  // (`hasSwing: z.boolean()`), a report with no correction. Read by two
  // advocates, one per side, 2026-11-20.
  'unicorn/consistent-boolean-name': [
    'error',
    {
      checkArguments: 'prohibit',
      checkFunctions: 'prohibit',
      checkMethods: 'prohibit',
      checkVariables: 'prohibit',
    },
  ],
  // Owned by `perfectionist/sort-classes`.
  'unicorn/consistent-class-member-order': 'off',
  'unicorn/consistent-destructuring': 'error',
  'unicorn/consistent-function-style': ['error', { default: 'arrow-function' }],
  // `checkNamePlacement` (unicorn 81) stays at its default, off: it
  // moves a custom error's `name` from the class field to a property
  // descriptor written by hand on the prototype, where the built-in
  // errors carry theirs. The field is what TypeScript checks (`override
  // readonly name = '…'` gives the name its literal type, and
  // `noImplicitOverride` holds the override) and what the language's
  // own documentation writes (an own `name`, MDN's custom error types);
  // the descriptor is typed `string`, out of the type system's reach
  // (the rule still matches its literal to the class name). What the
  // move changes is enumerability, an own `name` showing in
  // `Object.keys`, a spread and `JSON.stringify` where an inherited one
  // does not; the error prints the same either way (stack header,
  // `String()`, `util.inspect`: measured on Node 22.23, 2026-12-15).
  'unicorn/custom-error-definition': 'error',
  'unicorn/expiring-todo-comments': expiringTodoComments,
  'unicorn/iteration-fallback-style': 'error',
  // Vocabulary opt-out: the abbreviation renames it forces
  // (`args` -> `arguments_`, ...) fight the domain naming.
  'unicorn/name-replacements': 'off',
  // CONFLICTING: the rule merges adjacent one-line block comments into
  // one multi-line block, the form `@stylistic/multiline-comment-style`
  // at `separate-lines` exists to rewrite. Under `--fix` the two chain:
  // the merged block comes out as a `//` group padded with two empty
  // comment lines, and no report is left to say so (reproduced
  // 2026-12-15, unicorn 81.0.2 with @stylistic 6.1.0), the conflict
  // `single-line-block-comment-style` is off for below. A remark over
  // several lines is a `//` group here. New in unicorn 81
  // (`recommended`), so a live off; the app preset's CSS block, where
  // no line comment exists and no second fixer follows, turns it on.
  'unicorn/no-adjacent-block-comments': 'off',
  // Owned by `import-x/no-anonymous-default-export`.
  'unicorn/no-anonymous-default-export': 'off',
  'unicorn/no-array-front-mutation': 'error',
  // Owned by `jsdoc/require-asterisk-prefix` at `always`, its mutually
  // exclusive twin: the house style keeps the `*` line prefix in doc
  // blocks and this rule's whitespace fixer deletes it — 1633 doc blocks
  // over the eight repositories (2026-10-09) would be rewritten twice
  // in opposite directions, and 92 of them sit outside the jsdoc
  // block's perimeter (tests, scripts), where nothing would restore the
  // prefix. Lived in the refusal ledger until unicorn 77 put the rule in
  // `recommended`; a LIVE off since.
  'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
  // `checkContinue` stays at its default, off: an early guard in a
  // loop is what `unicorn/prefer-continue` asks for, and what its fixer
  // writes. With the option on, that fixer's own output is reported
  // here in a nested loop, with no fix and no way out but extracting
  // the loop, `no-labels` refusing the label this rule accepts. The
  // option exists to end that contradiction (unicorn 76).
  'unicorn/no-break-in-nested-loop': 'error',
  // Unicorn 81's opt-in rule, adopted: an error caught and thrown again
  // under a new `message` is the same object telling another story. Its
  // `stack` keeps the first message if anything read it before the
  // rewrite and takes the second if nothing did (the header is
  // formatted at the first read: measured on Node 22.23, 2026-12-15),
  // so what a log shows depends on who looked first. Context is added
  // by wrapping, the caught error as `cause`, which
  // `preserve-caught-error` already asks of every error built in a
  // `catch`; this rule closes the other door. Upstream leaves it off
  // for code that rewrites to keep the thrown error's class and `code`:
  // both are still there to read, on the `cause`.
  'unicorn/no-caught-error-message-rewrite': 'error',
  // `eslint-plugin-unicorn` 76's `checkConditionals` (off by default): a
  // value built by guarded `push` calls right after its initialization
  // is built in its literal instead, conditional spreads included. One
  // site over the eight repositories (api-core's ordered policy
  // builder), which rewrites safely into a literal that shows the order
  // at a glance; the rule's own abstention from fixing it in TypeScript
  // concerns the autofix, not the code — an explicit array annotation
  // keeps the contextual typing. Refused on 2026-09-22 for that one
  // site, adopted on 2026-09-23: the base rule was already at `error`
  // with its rewrites made, and the extension asks nothing different.
  'unicorn/no-immediate-mutation': ['error', { checkConditionals: true }],
  // REDUNDANT: Prettier never leaves a blank line at the top of a file
  // on any type the family formats, and `format` runs on every surface
  // the family lints — 0 sites over the eight repositories on every
  // surface (TS, CSS, HTML, JSON, Markdown, YAML; 2026-10-09). New in
  // unicorn 77 (`recommended`, every language); eslint-config-prettier
  // 10.1.8 predates it and does not list it yet — delete this line the
  // day it does, as it already lists `number-literal-case`. The YAML
  // block restates the off, since it extends unicorn's YAML preset
  // without eslint-config-prettier.
  'unicorn/no-leading-empty-lines': 'off',
  // Owned by `import-x/no-named-default` (imports; the export form it
  // also covers is unused here).
  'unicorn/no-named-default': 'off',
  // The Homey SDK and both wire protocols speak `null` (JSON has no
  // `undefined`): banning it fights the domain at every boundary. Since
  // unicorn 81 the rule reports the `null` type too, which those wire
  // types are written with.
  'unicorn/no-null': 'off',
  // Unicorn 78's opt-in rule, adopted: a function whose EVERY caller
  // wraps the result the same way (`new Set(f())`, `Number(f())`) is the
  // indirection the 2026-10 simplification hunt removed by hand; one
  // site over the eight repositories (an api-core test helper every
  // caller wrapped in `new URLSearchParams()`), paid by its adoption.
  'unicorn/no-repeated-call-wrappers': 'error',
  // Owned by `@typescript-eslint/no-this-alias` (same two selectors,
  // same default filter; recommended and strict-type-checked).
  'unicorn/no-this-assignment': 'off',
  // Owned by `@typescript-eslint/no-unnecessary-boolean-literal-compare`.
  'unicorn/no-unnecessary-boolean-comparison': 'off',
  // Unicorn 78's second opt-in rule, adopted in the sources (8.2.0): an
  // argument that restates the callee's default couples the caller to a
  // value it does not own — the default is the callee's contract. Zero
  // sites over the eight repositories' sources (2026-10-14); the test
  // block turns it off, where an explicit value is the scenario.
  'unicorn/no-unnecessary-default-arguments': 'error',
  'unicorn/no-unreadable-new-expression': 'error',
  // Shared rather than app-only, for the reason `no-alert` is:
  // homey-kit's webview sources compile under `lib: DOM` in a
  // library-preset repo, and the other libraries pay nothing (no
  // `innerHTML` sink exists without the DOM lib). Moved from the app
  // preset 2026-09-27.
  'unicorn/no-unsafe-dom-html': 'error',
  'unicorn/no-unused-properties': 'error',
  // `checkConditionalPushSpreads` (unicorn 81, off by default): a
  // `push` or an `unshift` whose only argument spreads
  // `condition ? [...] : []` is a conditional call written as an
  // expression, one of its branches calling the method with nothing;
  // the option asks for the `if`. It reads the statement alone. Right
  // after the initialization of the array, `no-immediate-mutation`
  // above reports the same statement, and its fix folds the spread into
  // the literal, where it is legal for both (verified under `--fix`,
  // 2026-12-15).
  'unicorn/no-useless-spread': ['error', { checkConditionalPushSpreads: true }],
  // Consecutive guards that leave the same way are one guard: the rule
  // holds it for simple conditions, and the two options, off by
  // default, hold it wherever it is true. `checkCompoundConditions`:
  // the shape of a condition (`&&`, `??`, a ternary, a negated group)
  // changes nothing to it. Upstream leaves those out for the density of
  // what they merge into, the preference the family settled the other
  // way for ternaries (`prefer-ternary` at `always`), and the merged
  // guard lints clean under this table. `checkMultiStatementBodies`:
  // bodies that run the same statements before the same exit are one
  // branch written twice, more duplication than the bare exit; in
  // TypeScript the rule combines them only with type information and
  // identical reference types, which the family's type-aware lint
  // supplies. No site over the eight repositories for either
  // (2026-09-22, 2026-10-09).
  'unicorn/prefer-combined-guards': [
    'error',
    { checkCompoundConditions: true, checkMultiStatementBodies: true },
  ],
  'unicorn/prefer-dispose': 'error',
  // The first of five rules that each write an API Node 24 or 26
  // ships, on since the device floor reached Node 26
  // (`DEVICE_NODE_FLOOR`, whose suite ties the reusable CI's coverage
  // leg to it): this one, `prefer-iterator-concat`,
  // `prefer-regexp-escape` and the two `prefer-uint8array-*` below.
  // The webview floor has none of the five APIs, so
  // `webviewFloorBlock` turns the five off, where es-x refuses what
  // they would write. `Error.isError()` (Node 24) reads the brand an
  // error carries, where `instanceof` asks which realm's `Error` built
  // it and says no to an error from another one, a `vm` context or a
  // test environment's.
  'unicorn/prefer-error-is-error': 'error',
  // Mutually exclusive twin of `prefer-number-properties`' `checkNaN`:
  // the family picks `Number.NaN` (SonarCloud S7773 counts against the
  // house bar's zero issues, and it pairs with the mandated
  // `Number.isNaN`).
  'unicorn/prefer-global-number-constants': 'off',
  'unicorn/prefer-import-meta-properties': 'error',
  // Floor-bound (see `prefer-error-is-error` above). `Iterator.concat()`
  // (Node 26) walks its sources in turn, where spreading them into an
  // array literal builds a temporary array only to iterate it.
  'unicorn/prefer-iterator-concat': 'error',
  // Stricter than the v72 default: varying-base member accesses stay
  // reported so the shared shape is factored out (`ternaryShapeOptions`).
  'unicorn/prefer-minimal-ternary': ['error', ternaryShapeOptions],
  // `checkStrings` (unicorn 81, off by default): a numeric character
  // reference in a string is markup handed to something that decodes
  // it, and it names nothing there either (`&#xA0;` against `&nbsp;`).
  // Suggestions only, no fixer: the author confirms the string is
  // markup. Without the option the rule reads JSX alone, which the
  // family does not write.
  'unicorn/prefer-named-character-references': [
    'error',
    { checkStrings: true },
  ],
  // Stricter than the v72 default (see `prefer-global-number-constants`
  // above).
  'unicorn/prefer-number-properties': ['error', { checkNaN: true }],
  // Refused, a live off: it bans `(subject?, options?)`, the platform's own
  // idiom — WebIDL's `Response(body?, init = {})`, `Blob(parts?, options =
  // {})`, `TextDecoder(label?, options = {})`, ECMA-402's `(locales?,
  // options?)` — where the W3C TAG's design principles (§6.5) fold a
  // SERIES of optional arguments into the dictionary, not the subject
  // that precedes it. Its options object is a type-shape heuristic (any
  // record): 10 of its 16 sites over the eight repositories (unicorn 80,
  // 2026-11-16) end on an injected collaborator (the `Redaction` engine),
  // an adapter double or a data record. And its remedy keys the dominant
  // call to spare the rare padded one (`createSettingStore`: 110 of 114
  // calls pass the seed alone or nothing, 2 pad a `{}`), the trade WebIDL
  // rejects. `checkWithoutOptionsObject` only adds reports to this check,
  // so it cannot be taken alone.
  'unicorn/prefer-options-parameter': 'off',
  // Floor-bound (see `prefer-error-is-error` above). `RegExp.escape()`
  // (Node 24) is the platform's own escaping of a string meant as a
  // literal pattern, where a hand-written character class is a list
  // somebody has to keep complete.
  'unicorn/prefer-regexp-escape': 'error',
  // Owned by `@typescript-eslint/prefer-regexp-exec` (through
  // `stylisticTypeChecked`): one owner for exec over match, as for
  // `regexp/prefer-regexp-exec` (refused 7.0.0). Both report the common
  // `text.match(/re/)`, so running both doubles every report. Neither is a
  // superset, measured over 82 shapes (2026-11-18): the owner alone reports
  // string patterns, boolean contexts and template-literal receivers; this
  // rule alone reaches a receiver typed by a generic's string constraint
  // (`T['name']`, `Extract<keyof T, string>`) and a RegExp subtype — 0
  // sites over the eight repositories. New in unicorn 80's `recommended`.
  'unicorn/prefer-regexp-exec': 'off',
  'unicorn/prefer-short-arrow-method': 'error',
  // Owned by `@typescript-eslint/prefer-string-starts-ends-with`.
  'unicorn/prefer-string-starts-ends-with': 'off',
  'unicorn/prefer-temporal': 'error',
  // The statement-side twin of `prefer-minimal-ternary` (unicorn 78 added
  // the option): the same shape policy, stated once in
  // `ternaryShapeOptions`, so the two rules cannot drift apart. Unicorn
  // 80's `checkNestedTernaries` stays at its `false` default: it lifts
  // the boundary the `always` verdict relies on — a guard is left alone
  // when merging it would put a ternary inside a ternary — and what it
  // writes the family forbids. Its 36 reports over the eight
  // repositories fix into 35 rewrites: 32 are rejected by
  // `no-nested-ternary`, the other three bury a ternary inside one
  // branch of the new one (2026-11-16).
  'unicorn/prefer-ternary': ['error', 'always', ternaryShapeOptions],
  // Floor-bound, both (see `prefer-error-is-error` above).
  // `Uint8Array#toBase64()`, `Uint8Array.fromBase64()` and their hex
  // twins (Node 26) are the standard's codecs: no `Buffer`, which only
  // Node has, and no `btoa`/`atob` round trip through a binary string.
  // `checkBufferDecoding` stays at its default, the strict side: a
  // `Buffer.from(text, 'base64')` is reported too.
  'unicorn/prefer-uint8array-base64': 'error',
  'unicorn/prefer-uint8array-hex': 'error',
  // Same move as `no-unsafe-dom-html`. Caveat recorded: the rule flags
  // ANY one-argument `.postMessage(x)` regardless of receiver, so a
  // future `MessagePort`, `BroadcastChannel` or `worker_threads` post in
  // a library would false-positive — the answer then is to rename this
  // reason to what it really guards, never to disable.
  'unicorn/require-post-message-target-origin': 'error',
  // REDUNDANT: Prettier writes these parentheses itself. The rule is a
  // `layout` rule by its own `meta.type`, and on every node kind it
  // checks (logical, binary, conditional, assignment, `as`, `satisfies`,
  // type assertion, `await`, `yield`) Prettier's needs-parens adds them
  // and never strips one: 14 reports on an unformatted fixture, 0 on its
  // formatted twin, 0 sites over the eight repositories (2026-11-16).
  // Only a node under `prettier-ignore`, which Prettier leaves verbatim,
  // escapes it — the family writes none (28 shapes, 2026-11-18). New in
  // unicorn 80's `recommended`; eslint-config-prettier 10.1.8 predates
  // it — delete this line the day it lists the rule, as for
  // `no-leading-empty-lines` above.
  'unicorn/require-spread-parentheses': 'off',
  // CONFLICTING with `@stylistic/multiline-comment-style` at
  // `separate-lines`, in either of its styles. `multiline`, the default
  // `recommended` turns on, expands a one-line block into three lines,
  // which `separate-lines` then rewrites into a `//` group padded with
  // two empty lines; on a one-line doc block it writes the starless
  // form, and at column zero that block ends as line comments too — a
  // published description, or the `@type` of a JS config file, demoted
  // by an unattended `--fix` with no report left (reproduced
  // 2026-11-20). `single-line` collapses the very three-line block
  // `separate-lines` rewrites: two fixers on one range. Its `ignore`
  // patterns read the text without its delimiters, so a doc block
  // cannot be exempted. The shape of a doc block is
  // `jsdoc/multiline-blocks`'; a plain one-line `/* … */` is left to
  // review, no rule of the loaded plugins turning it into a `//` line.
  'unicorn/single-line-block-comment-style': 'off',
  'unicorn/try-complexity': 'error',
  'use-isnan': ['error', { enforceForIndexOf: true }],
  'valid-typeof': ['error', { requireStringLiterals: true }],
  yoda: 'error',
}

// Every type the rule can admit is refused; only the measured `allow`
// entries interpolate.
const templateExpressionOptions = (
  allow: readonly TemplateExpressionAllowEntry[],
): Record<string, unknown> => ({
  allow: [...allow],
  allowAny: false,
  allowArray: false,
  allowBoolean: false,
  allowNever: false,
  allowNullish: false,
  allowNumber: false,
  allowRegExp: false,
})

// A namespace import hides which names a module uses; the family
// imports by name. 4.18's `import-x/avoid-namespace-import` rather than
// `no-namespace`, its fixable twin, because this one exempts
// `import type * as` by construction — the module-type naming a mocked
// module needs (`mockModule<typeof HomeyLib>`: `consistent-type-imports`
// refuses a `typeof import()` annotation) and the same-name
// disambiguation of com.melcloud's `types/classic-capabilities.mts`,
// twelve sites over the three apps (2026-11-09) that `no-namespace`'s
// `ignore` globs cannot carve out. The one documented VALUE exception
// travels in `namespaceImportAllow`: com.melcloud disambiguates
// melcloud-api's two wire vocabularies with `import * as Classic/Home
// from '@olivierzal/melcloud-api/{classic,home}'` — 31 sites in 27 files
// — the consumption the library's `classic.ts` and `home.ts` entries
// document, and names those two entries in its overlay.
const namespaceImportEntry = (
  namespaceImportAllow: readonly string[] | undefined,
): Linter.RuleEntry =>
  namespaceImportAllow === undefined
    ? 'error'
    : ['error', { allowList: [...namespaceImportAllow] }]

// Both premises of `import-x/no-unused-modules` are about modules: one
// exists to export, and an export exists for another module of the
// repository to import. Neither holds for a file something else loads
// by its path, so those are named and every other file is held to both.
// The rule lists the repository's files from the node process cwd, the
// root a lint run starts from, and resolves these patterns against it.
const unusedModulesEntry = (
  entryPointFiles: readonly string[],
): Linter.RuleEntry => [
  'error',
  {
    ignoreExports: [loadedByPathGlob, ...entryPointFiles],
    missingExports: true,
    unusedExports: true,
  },
]

/**
 * The main rule table of a preset: the static table, merged with the
 * entries that preset's knobs shape.
 * @param options - The preset's knobs.
 * @param options.entryPointFiles - The files something other than a
 * module of the repository loads by its path, beyond the family's
 * conventions.
 * @param options.extraneous - What `import-x/no-extraneous-dependencies`
 * admits: the globs that may import a devDependency, and whether type
 * imports count.
 * @param options.namespaceImportAllow - The import sources kept in
 * namespace form.
 * @param options.naming - The preset's share of the naming convention:
 * its boolean filter and the entries spliced into the family policy.
 * @param options.templateExpressionAllow - The types a template literal
 * may interpolate.
 * @param options.unassignedImportAllow - The side-effect imports
 * admitted.
 * @returns The rule table.
 */
export const sharedMainRules = ({
  entryPointFiles,
  extraneous,
  namespaceImportAllow,
  naming,
  templateExpressionAllow = [],
  unassignedImportAllow,
}: SharedMainRulesOptions): NonNullable<Config['rules']> => ({
  ...staticMainRules,
  '@typescript-eslint/naming-convention': [
    'error',
    ...namingConventionEntries(naming),
  ],
  '@typescript-eslint/restrict-template-expressions': [
    'error',
    templateExpressionOptions(templateExpressionAllow),
  ],
  'import-x/avoid-namespace-import': namespaceImportEntry(namespaceImportAllow),
  'import-x/no-extraneous-dependencies': [
    'error',
    {
      bundledDependencies: false,
      devDependencies: [...extraneous.devDependencies],
      ...(extraneous.includeTypes === true && { includeTypes: true }),
      optionalDependencies: false,
      peerDependencies: false,
    },
  ],
  'import-x/no-unassigned-import':
    unassignedImportAllow === undefined
      ? 'error'
      : ['error', { allow: [...unassignedImportAllow] }],
  'import-x/no-unused-modules': unusedModulesEntry(entryPointFiles),
})

/**
 * The perfectionist settings of both main blocks: one alphabet, case
 * sensitive, and members kept contiguous.
 */
export const perfectionistSettings: Record<string, Record<string, unknown>> = {
  perfectionist: {
    alphabet: Alphabet.generateRecommendedAlphabet()
      .sortByNaturalSort('en-US')
      .placeCharacterBefore({ characterAfter: '-', characterBefore: '/' })
      .getCharacters(),
    ignoreCase: false,
    locales: 'en-US',
    newlinesBetween: 0,
    newlinesInside: 0,
    order: 'asc',
    partitionByComment: false,
    partitionByNewLine: false,
    type: 'custom',
  },
}

// Exempts a SHAPE rather than an origin, the way the app preset's
// multi-segment snake_case entry does: an uppercase-initial key in a
// library's root config files. Two tool-imposed origins wear it,
// neither ours to rename — typedoc matches the keys of
// `externalSymbolLinkMappings` VERBATIM against the exported symbol
// (`Redaction`, `LifecycleEvents`: PascalCase by the family's own
// `typeLike` format) and renders those of `navigationLinks` as labels
// (`GitHub`, a proper noun). Measured 2026-09-28 over the seven
// consumers' root config files with the core policy: nine findings,
// every one such a key, all in the four libraries' `typedoc.config.js`;
// the three apps at zero — and typedoc never runs on an app, so the
// entry is the library preset's alone and the app preset keeps the
// bare core on its config files. The rule cannot see which map a key
// sits in, so the filter stands for the origin and is the whole
// verdict: `format: null`, like every imposed-name entry of the family
// (a `format: ['PascalCase']` on it would be inert — typescript-eslint
// checks "uppercase first, no underscore", which the filter already
// guarantees). Anchored, so a quoted key (`'GitHub Packages'`,
// `'SessionAPI.initialize'`) keeps riding the `requiresQuotes` skip and
// a `Legacy_key` spelling stays on the core, where it reports. Until
// 7.0.0 the rule was `off` on those files with no recorded reason; the
// shape over an exact list is a declared verdict (CLAUDE.md, naming
// doctrine).
/**
 * The naming entry that admits an uppercase-initial key in a library's
 * root config files, where typedoc imposes the spelling.
 */
export const typedocKeyEntry: Readonly<Record<string, unknown>> = {
  filter: { match: true, regex: '^[A-Z][A-Za-z0-9]*$' },
  format: null,
  selector: 'objectLiteralProperty',
}

/**
 * The glob of a repository's root config files (`eslint.config.ts`,
 * `vitest.config.ts`, `typedoc.config.js`…).
 */
export const configFileGlob = '*.config.{js,mjs,mts,ts}'

/**
 * The files something other than a module of the repository loads by
 * its path, in every repository of the family: a tool its root config,
 * the test runner a test file, the compiler a compile-time guard
 * (`tests/types`) or an ambient declaration, node a script. ONE
 * pattern, alternatives in braces, because
 * `import-x/no-unused-modules` stops the run on a pattern that matches
 * no file, and no repository has every kind: a group is found as soon
 * as one alternative is, and every repository has a root config.
 */
const loadedByPathGlob = `{${[
  configFileGlob,
  'tests/**/*.test.ts',
  'tests/types/**/*.ts',
  '**/*.d.ts',
  'scripts/**',
].join(',')}}`

/**
 * The block of the root config files: the main table applies there,
 * with the departures a config file imposes.
 * @param naming - The preset's share of the naming convention, never
 * a wire vocabulary.
 * @returns The block, scoped to the root config files.
 */
export const configTsBlock = (naming: NamingConventionOptions): Config => ({
  files: [configFileGlob],
  rules: {
    // The family naming policy restated — the preset's platform entries,
    // never a wire vocabulary (a config file speaks no wire) — plus the
    // tool-imposed shape the caller names (the library preset's
    // `typedocKeyEntry` above; the app preset names none).
    '@typescript-eslint/naming-convention': [
      'error',
      ...namingConventionEntries(naming),
    ],
    // The `const config = defineConfig(...)` / `export default config`
    // spelling here is DERIVED, not stylistic, and the global
    // `no-anonymous-default-export` tightening is what enforces it.
    // The docs of every loader this block serves write
    // `export default defineConfig(...)`, but both family tsconfig
    // bases hold every included file — config files among them — to
    // `isolatedDeclarations`, and TypeScript cannot annotate a default
    // export: the docs form is a hard TS9037 on every tree (measured
    // 2026-08-12 on this repo). The annotated const is that form's
    // only compilable spelling, so the lint ban makes the compiling
    // shape also the linted shape. Re-evaluate if TypeScript learns
    // default-export annotations or config files leave the
    // `isolatedDeclarations` surface.
    'import-x/no-default-export': 'off',
    // Config loaders (eslint, vitest, prettier, typedoc) consume
    // default exports.
    'import-x/prefer-default-export': ['error', { target: 'any' }],
  },
})

// The JS config files (`@ts-check` + JSDoc types) keep the full typed
// rule set; the only rule stepping aside is the one whose fix JS
// cannot spell: a return-type annotation is TypeScript-only syntax.
/**
 * The block of the JavaScript config files: the four rules a
 * TypeScript-scoped layer leaves them without, and the one annotation
 * they cannot write.
 */
export const configJsBlock: Config = {
  files: ['*.config.{js,mjs}'],
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off',
    // `typescript-eslint`'s `eslint-recommended` layer — what turns these
    // four on everywhere else — is `files`-scoped to the TypeScript
    // extensions, so the four `typedoc.config.js` had no owner. Zero
    // sites (2026-09-27).
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-rest-params': 'error',
    'prefer-spread': 'error',
  },
}

/**
 * The JSON block: `@eslint/json`'s recommended rules and the two
 * unicorn rules that read the language, the manifest and the lock
 * aside.
 * @param extraIgnores - The JSON files a preset keeps out of it.
 * @returns The config block.
 */
export const jsonBlock = (
  extraIgnores: readonly string[] = [],
): ConfigWithExtends => ({
  extends: [json.configs.recommended],
  files: ['**/*.json'],
  ignores: ['**/package-lock.json', '**/package.json', ...extraIgnores],
  language: 'json/json',
  // Unicorn is loaded for two of its JSON-capable rules, enumerated
  // the way the Markdown block does: its `recommended-json` preset
  // would re-open the asterisk-prefix conflict on a second language
  // and demand kebab-case of Homey's `.homeycompose` ids
  // (`filename-case`, 62 sites), external names that are not the
  // family's to change (measured 2026-10-09).
  plugins: { unicorn },
  rules: {
    'json/sort-keys': ['error', 'asc', { caseSensitive: true, natural: true }],
    'json/top-level-interop': 'error',
    // The JSON twin of core `no-loss-of-precision` (recommended, JS
    // only): a numeric literal that does not survive binary64 is a
    // silent value change, and manifest numbers parse into the same
    // doubles. `json/no-unsafe-values` shares only the past-2^53
    // integer surface; a decimal that loses digits is covered by
    // nothing else. Zero sites over the family's JSON (2026-10-09);
    // off in every unicorn 77 preset, so it is enabled here or
    // nowhere.
    'unicorn/no-loss-of-precision': 'error',
    // The JSON twin of a verdict taken twice already — core
    // `no-irregular-whitespace` with `skipStrings: false` and
    // `yml/no-irregular-whitespace` with `skipQuotedScalars: false`:
    // the raw invisible character is forbidden, its escaped spelling
    // is byte-identical after the parse, and the fixer writes it.
    // Not owned: @eslint/json 2.1 ships no whitespace rule. Two
    // fixable sites family-wide, both com.melcloud (a U+202F in a
    // French changelog string, a U+00A0 before `%` in a vendored
    // capability; 2026-10-09); the app preset's `app.json` and
    // `locales/*.json` ignores keep the locale strings out.
    'unicorn/prefer-escaped-irregular-whitespace': 'error',
    // The main table's verdict on the strings, the one node the rule
    // reads in JSON (under `checkStrings`): a numeric character reference
    // in a compose or config string names nothing, the named one says
    // which character it is. In unicorn 81's `recommended-json`, which
    // this block does not extend; suggestions only.
    'unicorn/prefer-named-character-references': [
      'error',
      { checkStrings: true },
    ],
  },
})

/**
 * The Markdown block: every `@eslint/markdown` rule on GitHub-flavoured
 * Markdown, and the unicorn rules that read the language.
 */
export const markdownBlock: ConfigWithExtends = {
  extends: [markdown.configs.recommended],
  files: ['**/*.md'],
  language: 'markdown/gfm',
  plugins: { unicorn },
  rules: {
    'markdown/fenced-code-meta': 'error',
    'markdown/no-bare-urls': 'error',
    'markdown/no-duplicate-headings': 'error',
    'markdown/no-html': 'error',
    'markdown/no-missing-atx-heading-space': [
      'error',
      { checkClosedHeadings: true },
    ],
    'markdown/no-missing-label-refs': [
      'error',
      { allowLabels: ['!CAUTION', '!IMPORTANT', '!NOTE', '!TIP', '!WARNING'] },
    ],
    'markdown/no-missing-link-fragments': ['error', { ignoreCase: false }],
    'markdown/no-space-in-emphasis': ['error', { checkStrikethrough: true }],
    'markdown/table-column-count': ['error', { checkMissingCells: true }],
    'unicorn/expiring-todo-comments': expiringTodoComments,
    'unicorn/no-empty-file': 'error',
    // Not owned: `markdown/no-empty-links` (recommended) checks
    // DESTINATIONS, this one the link TEXT — `[](url)`, a whitespace
    // label, a badge image without `alt`. An accessibility guard at
    // zero sites over the family's 45 Markdown files (2026-10-09);
    // off in unicorn's `recommended`, on in its `recommended-markdown`,
    // which this block does not extend (its `filename-case` would
    // rename README.md and CHANGELOG.md, GitHub's conventional names).
    'unicorn/no-empty-link-text': 'error',
    // `javascript:` destinations in links, images, autolinks and
    // reference definitions. Core `no-script-url` is JS-only, so
    // nothing owns it, and the family's Markdown IS rendered with live
    // links (GitHub; typedoc folds the README into the docs). Zero
    // sites (2026-10-09); off in every unicorn 77 preset.
    'unicorn/no-javascript-url': 'error',
    'unicorn/no-missing-local-resource': 'error',
    // A numeric character reference names nothing (`&#xA0;`), the named
    // one says which character it is (`&nbsp;`), from the HTML5 table
    // CommonMark reads. In unicorn 81's `recommended-markdown`, which
    // this block does not extend; fixable, code spans left alone.
    'unicorn/prefer-named-character-references': 'error',
  },
}

/**
 * The changelog's departure from the Markdown block: release sections
 * repeat their own headings by design, so only siblings are compared.
 */
export const changelogBlock: Config = {
  files: ['CHANGELOG.md'],
  rules: {
    'markdown/no-duplicate-headings': ['error', { checkSiblingsOnly: true }],
  },
}

const sharedTestRules: NonNullable<Config['rules']> = {
  // Fixtures and assertions are literal-heavy by nature.
  '@typescript-eslint/no-magic-numbers': 'off',
  // Owned by `vitest/unbound-method`, the mock-aware port.
  '@typescript-eslint/unbound-method': 'off',
  // Suites are one `describe` per function — length caps target
  // production code, not test tables — and `describe` > `it` > callback
  // > mock factory nests four to six deep by construction.
  'max-lines-per-function': 'off',
  'max-nested-callbacks': 'off',
  'max-statements': 'off',
  // `vitest` 5 makes `toThrow('')` match ANY message (vitest 4 read it as
  // an exactly-empty message), so the argument turns the assertion
  // vacuous while `require-to-throw-message` still sees an argument.
  // Zero sites in the family (2026-09-15); the selector also meets
  // `.not.toThrow('')`, where the fix is the same — drop the argument.
  'no-restricted-syntax': [
    'error',
    {
      message:
        "vitest 5: toThrow('') matches any message — name the message or drop the empty-string argument.",
      selector:
        "CallExpression[callee.property.name=/^toThrow(Error)?$/][arguments.0.type='Literal'][arguments.0.value='']",
    },
  ],
  // Mock builders nest factories.
  'unicorn/max-nested-calls': ['error', { max: 4 }],
  // A test states the values of the scenario it exercises, defaults
  // included: a fixture's default moving must not silently change what a
  // test checks. 69 sites over the eight repositories' suites
  // (2026-10-14), every one such a value — the author's own reason for
  // keeping the rule out of `recommended`, met in the one place it holds.
  'unicorn/no-unnecessary-default-arguments': 'off',
  // Without options the rule is a no-op; the suites use `.each`
  // exclusively.
  'vitest/consistent-each-for': [
    'error',
    { describe: 'each', it: 'each', suite: 'each', test: 'each' },
  ],
  'vitest/consistent-test-filename': 'error',
  'vitest/consistent-test-it': ['error', { fn: 'it' }],
  'vitest/consistent-vitest-vi': 'error',
  // `vitest` 5 throws on a hoisted API outside the top level; the rule
  // stays as the static, pre-run signal that names the line.
  'vitest/hoisted-apis-on-top': 'error',
  // The same three levels for suites, where the plugin's default is
  // 5: a test read under four titles has lost its subject. RuboCop's
  // `RSpec/NestedGroups` holds the same bound by default.
  'vitest/max-nested-describe': ['error', { max: 3 }],
  'vitest/no-alias-methods': 'error',
  'vitest/no-conditional-in-test': 'error',
  'vitest/no-conditional-tests': 'error',
  // The recommended preset ships this at 'warn' (zero-warning policy).
  'vitest/no-disabled-tests': 'error',
  'vitest/no-duplicate-hooks': 'error',
  'vitest/no-large-snapshots': 'error',
  // `vitest` 5 clears every mock before each test (`clearMocks` defaults
  // to true), so a hook-level clear restates the runner; a mid-test
  // phase boundary is `mock.mockClear()` on the one mock it concerns.
  'vitest/no-restricted-vi-methods': [
    'error',
    {
      clearAllMocks:
        'vitest 5 clears every mock before each test; a hook-level clear restates the runner — use mock.mockClear() for a mid-test phase boundary.',
    },
  ],
  'vitest/no-test-return-statement': 'error',
  // Union of the seven per-hook `padding-around-*` rules. Kept after
  // eslint-config-prettier 10.2 turned the padding rules off as
  // formatting-only: Prettier keeps a blank line but never writes one,
  // so no formatter guarantees the padding this rule asks for.
  'vitest/padding-around-all': 'error',
  'vitest/prefer-called-times': 'error',
  'vitest/prefer-called-with': 'error',
  'vitest/prefer-comparison-matcher': 'error',
  'vitest/prefer-describe-function-title': 'error',
  'vitest/prefer-each': 'error',
  'vitest/prefer-equality-matcher': 'error',
  'vitest/prefer-expect-assertions': [
    'error',
    {
      disallowHasAssertions: true,
      onlyFunctionsWithExpectInCallback: true,
      onlyFunctionsWithExpectInLoop: true,
    },
  ],
  'vitest/prefer-expect-resolves': 'error',
  'vitest/prefer-expect-type-of': 'error',
  'vitest/prefer-hooks-in-order': 'error',
  'vitest/prefer-hooks-on-top': 'error',
  'vitest/prefer-import-in-mock': 'error',
  'vitest/prefer-importing-vitest-globals': 'error',
  'vitest/prefer-lowercase-title': 'error',
  'vitest/prefer-mock-promise-shorthand': 'error',
  // Sync twin of `prefer-mock-promise-shorthand`: `mockReturnValue(x)`
  // over `mockImplementation(() => x)`. Three sites family-wide
  // (2026-09-27), fixable.
  'vitest/prefer-mock-return-shorthand': 'error',
  'vitest/prefer-snapshot-hint': 'error',
  'vitest/prefer-spy-on': 'error',
  'vitest/prefer-strict-boolean-matchers': 'error',
  'vitest/prefer-strict-equal': 'error',
  'vitest/prefer-to-be': 'error',
  'vitest/prefer-to-contain': 'error',
  'vitest/prefer-to-have-been-called-times': 'error',
  'vitest/prefer-to-have-length': 'error',
  // A test with no body is declared pending with the runner's own
  // marker, not left as an empty callback it reports green. Zero sites
  // (2026-09-27).
  'vitest/prefer-todo': 'error',
  'vitest/prefer-vi-mocked': 'error',
  // An unawaited `expect.poll` has thrown at runtime since vitest 4; the
  // rule is the static signal.
  'vitest/require-awaited-expect-poll': 'error',
  'vitest/require-mock-type-parameters': [
    'error',
    { checkImportFunctions: true },
  ],
  'vitest/require-to-throw-message': 'error',
  'vitest/require-top-level-describe': 'error',
  'vitest/unbound-method': 'error',
  // `alwaysAwait`: a block-bodied `return expect(…).resolves` in a hook,
  // a `describe` body or a helper — where `no-test-return-statement`
  // (test bodies only) does not look — is reported; an expression-bodied
  // arrow stays accepted. The fixer is right for one site per file and
  // wrong for two or more non-async callbacks in one file (the second
  // gets `await` inside a non-async function), so a multi-site `--fix`
  // is read before it lands. vitest 5 fails an unawaited `resolves`,
  // `rejects` or `toMatchFileSnapshot` at runtime too; the rule stays as
  // the static, pre-run signal.
  'vitest/valid-expect': ['error', { alwaysAwait: true }],
  'vitest/warn-todo': 'error',
}

// Both presets pass their family's test rules; there is no caller for
// which an empty table would be right.
/**
 * The test block: vitest's recommended rules and the shared test
 * table, then the family's own.
 * @param extraRules - The test rules of the calling preset.
 * @returns The config block.
 */
export const testsBlock = (
  extraRules: NonNullable<Config['rules']>,
): ConfigWithExtends => ({
  extends: [vitest.configs.recommended],
  files: ['tests/**/*.ts'],
  rules: { ...sharedTestRules, ...extraRules },
  settings: { vitest: { typecheck: true } },
})

// The YAML table minus the `yml/sort-keys` entry, which the block adds
// with the family's step-key order. The block runs on ESLint's
// language API, not a parser: `ymlConfigs.standard` carries
// `language: 'yml/yaml'` since eslint-plugin-yml 3.0.0 (print-config on
// a workflow resolves `language: yml/yaml` and a `languageOptions`
// without parser), and that is what admits unicorn's YAML preset —
// ESLint (10.11 already) refuses an enabled rule whose `meta.languages`
// lacks the block's language, so `recommended-yaml` is the only unicorn
// preset that can be extended there, never `recommended`.
// eslint-config-prettier stays OUT of the block: its unicorn offs are JS
// verdicts and would silence `number-literal-case`, which Prettier does
// not own on YAML (`0XFF` and `1E3` survive a pass; `0xff` → `0xFF` and
// `1E3` → `1e3` are type-safe under YAML 1.2, measured 2026-10-09).
// Measured over the family's 115 YAML files with unicorn 77
// (2026-10-09): every preset rule at zero except `filename-case` and
// `name-replacements`. `filename-case` runs at the preset's bare
// setting: since unicorn 81 the rule itself exempts
// `.github/ISSUE_TEMPLATE`, the folder GitHub mandates, and the
// templates directly inside it, whose names the links to a template
// carry in their `template` query parameter. The `directoryRoots`
// option this block carried exempted the folder alone and has nothing
// left to add: same reports with and without it, for a misnamed file
// in that folder, beside it and in a sibling folder (measured
// 2026-12-15).
const staticYamlRules: NonNullable<Config['rules']> = {
  // REDUNDANT: Prettier prints `{}` and `[]` for an empty flow mapping
  // or sequence and formats every YAML file (`format` runs on them); off
  // by hand because eslint-config-prettier, which owns the same verdict
  // on JS, is not extended here.
  'unicorn/empty-brace-spaces': 'off',
  // The preset's bare `'error'` falls back to the hollow defaults; the
  // family options are restated wherever the rule runs.
  'unicorn/expiring-todo-comments': expiringTodoComments,
  // Vocabulary, the main table's verdict carried over: the only YAML
  // sites are file names — four `docs.yml` workflows and this
  // repository's `reusable-docs.yml`, a reusable the family pins BY PATH,
  // which `documentation.yml` would break (2026-10-09).
  'unicorn/name-replacements': 'off',
  // REDUNDANT: Prettier strips leading blank lines from YAML too (the
  // main table's reason, restated because the preset enables it here).
  'unicorn/no-leading-empty-lines': 'off',
  // Owned by `yml/no-trailing-zeros` below: on YAML this rule reports a
  // strict subset (`1.50`, never `1.0`) with byte-identical fixes, so
  // keeping it would double-report (measured 2026-10-09).
  'unicorn/no-zero-fractions': 'off',
  // The preset's bare `'error'` reads no YAML: there the rule checks
  // strings only, under `checkStrings`, the main table's verdict. An
  // issue form's `body` is Markdown GitHub renders, where a numeric
  // reference names nothing either.
  'unicorn/prefer-named-character-references': [
    'error',
    { checkStrings: true },
  ],
  'yml/file-extension': ['error', { extension: 'yml' }],
  'yml/key-name-casing': [
    'error',
    {
      camelCase: true,
      'kebab-case': true,
      SCREAMING_SNAKE_CASE: true,
      snake_case: true,
    },
  ],
  // 3.10: the one width rule for the one language Prettier never wraps
  // (a plain, quoted or folded scalar, a comment and a `uses:` line all
  // survive a pass at any length, measured 2026-11-09), so the 80
  // columns every other file of the family holds — Prettier's print
  // width, the hand-wrapped comments — reach YAML through this rule and
  // nothing else. Two exemptions, both external constraints, never the
  // corpus: a `uses:` line is one token by GitHub's grammar
  // (`{owner}/{repo}/{path}@{ref}`) carrying Dependabot's same-line
  // `# vX.Y.Z` comment, which a folded scalar would hide from both (84
  // of the 147 sites over the eight repositories), and a URL is
  // unbreakable (none yet). Everything else folds — `>-` for prose and
  // JSON inputs, `|` with continuations for shell: 63 sites, paid by
  // the adoptions.
  'yml/max-len': [
    'error',
    { code: 80, ignorePattern: String.raw`^\s*(- )?uses: `, ignoreUrls: true },
  ],
  // In neither preset (3.8.1): a plain `true:` key (`on:` under YAML
  // 1.1) reaches readers as a boolean. Zero sites 2026-09-22; YAML 1.2.
  'yml/no-boolean-key': 'error',
  // Mirrors the core `no-irregular-whitespace` verdict
  // (`skipStrings: false`): an NBSP inside a quoted `run:` or `name:`
  // scalar is reported too.
  'yml/no-irregular-whitespace': ['error', { skipQuotedScalars: false }],
  // Overrides `ymlConfigs.prettier`: Prettier keeps float spelling
  // (`1.50` survives a pass, probed 2026-09-15), so nothing owns this;
  // the fixer retags `x.0` as `x` (versions here are quoted).
  'yml/no-trailing-zeros': 'error',
  'yml/require-string-key': 'error',
  'yml/sort-sequence-values': [
    'error',
    {
      order: { caseSensitive: true, natural: true, type: 'asc' },
      pathPattern: '^.*$',
    },
  ],
}

// The one step-key order of the family: the app presets used to pass a
// seven-key subsequence of this list, and `yml/sort-keys` with an array
// `order` leaves keys absent from the list unpoliced, so on every
// workflow the family lints the two lists reported the same (measured
// 2026-10-14: no app step carries `continue-on-error`, `timeout-minutes`,
// `shell` or `working-directory`). One list, and an app step that one
// day carries one of the four is positioned instead of ignored.
const stepKeyOrder = [
  'id',
  'name',
  'if',
  'continue-on-error',
  'timeout-minutes',
  'uses',
  'with',
  'env',
  'shell',
  'working-directory',
  'run',
]

/**
 * The YAML block: the `yml` and unicorn presets for the language, and
 * the family's order of a workflow step's keys.
 */
export const yamlBlock: ConfigWithExtends = {
  // `files` keeps the `yml/*` rules off every non-YAML file.
  extends: [
    ymlConfigs.standard,
    ymlConfigs.prettier,
    unicorn.configs['recommended-yaml'],
  ],
  files: ['**/*.{yaml,yml}'],
  plugins: { unicorn },
  rules: {
    ...staticYamlRules,
    'yml/sort-keys': [
      'error',
      {
        order: { caseSensitive: true, natural: true, type: 'asc' },
        pathPattern: String.raw`^(?!jobs\.\w+\.steps\[\d+\]).*$`,
      },
      {
        order: [...stepKeyOrder],
        pathPattern: String.raw`^jobs\.\w+\.steps\[\d+\]$`,
      },
    ],
  },
}

const sharedPackageJsonRules: NonNullable<Config['rules']> = {
  // 1.11: one declaration of the package manager, in `devEngines` — the
  // npm field, read by npm 10.9+ and by Corepack 0.34+, where the
  // top-level `packageManager` is Corepack's alone and Corepack no
  // longer ships with Node 25+. A lone `devEngines.packageManager`
  // passes, so this constrains nothing until a `packageManager` key
  // appears: a latent guard of the `restrict-dist-tags` kind. No
  // repository declares one today (npm throughout).
  'package-json/consistent-package-manager-declaration': 'error',
  // 1.11: one spelling for the aliased fields — `license` and
  // `bundleDependencies`, the ones npm documents, over the aliases it
  // merely tolerates; fixable, zero sites.
  'package-json/consistent-property-aliases': 'error',
  // Guards the runtime pins — api-core, homey-kit, melcloud-api,
  // heatzy-api under `dependencies` — against a committed `file:`,
  // `link:` or relative pack rehearsal, the shape the 2026-09-07
  // dry adoptions took. It reads `dependencies` only: the
  // `@olivierzal/configs` rehearsal lands in `devDependencies`,
  // where `check-pins.sh` is the guard. A runtime `file:` pin
  // lints red on this rule until the re-pin — that red is the
  // point.
  'package-json/no-local-dependencies': 'error',
  // A script runs wherever the package is cloned, built or, through
  // `prepare`, installed from git, and npm hands it to `sh` on macOS and
  // Linux and to cmd.exe on Windows. One that only some of them read —
  // a command one platform lacks (`rm`, `open`), BSD against GNU tools
  // (`sed -i`), bash syntax under dash (`[[ … ]]`), an inline
  // `FOO=1 cmd` — fails there and nowhere else. The rule holds every
  // script to the three platforms, its default, and the `platforms`
  // option is not the answer to a report: what a script needs beyond a
  // portable command is Node (`node -e "fs.rmSync(…)"` where a build
  // purged with `rm -rf`), never a platform taken off the list.
  // Suggestions only, no fixer.
  'package-json/no-nonportable-scripts': 'error',
  // Field and collection order are the FORMATTER's:
  // `prettier-plugin-packagejson` (the family's prettier preset)
  // and these two rules all wrap `sort-package-json`, whose orders
  // are identical today but move in minors and ride two different
  // Dependabot groups. Nor are they identical everywhere:
  // `sort-collections` sorts the top-level keys of `exports`
  // code-unit-wise while sort-package-json keeps path order and
  // moves `default` last, so on a condition-keyed `exports:
  // { types, default }` ESLint writes `{ default, types }` —
  // TypeScript then stops seeing `types` — and Prettier restores
  // it: a fight reproduced 2026-09-27. Formatter owns; both off,
  // `order-properties` from `stylistic` and `sort-collections`
  // from `recommended`.
  'package-json/order-properties': 'off',
  // Adopted over an ABSENT domain: the family has no monorepo —
  // no `workspaces` key, no pnpm-workspace.yaml, and zero
  // `workspace:` specifiers across the eight repos (2026-08-30),
  // which are eight independent packages pinned to each other by
  // exact version. It can never fire today, and it is kept at
  // `error` as a latent guard: the day a workspace appears, the
  // rolling spec should be the default from the first commit
  // rather than a later cleanup. Drop it if the family commits to
  // staying multi-repo for good.
  'package-json/prefer-rolling-workspace-spec': 'error',
  'package-json/require-author': 'error',
  'package-json/require-bugs': 'error',
  'package-json/require-engines': 'error',
  // 1.13: an `overrides` selector without a version range (`"foo":
  // "1.2.3"` rather than `"foo@^1": "1.2.3"`) pins the transitive for
  // every version of every dependent, forever — the override outlives
  // the upstream fix it worked around. The family declares no
  // `overrides` at all (zero sites over the eight manifests,
  // 2026-11-04): the dependency doctrine in CLAUDE.md is the stronger
  // rule and is not mechanised; this is the latent guard, of the
  // `restrict-dist-tags` kind, for the day one is written. No fixer, no
  // options.
  'package-json/require-override-restrictions': 'error',
  // The manifest subpath, mechanised: once an `exports` map exists Node
  // hides `package.json` from consumers and linters unless it is
  // exported explicitly — the four runtime libraries carry
  // `"./package.json"` by hand and api-core/melcloud-api assert it in
  // their export-map tests; this package was the one that forgot (its
  // one site over the eight repositories, 2026-10-09). Conditional on an
  // `exports` key (`publishConfig.exports` winning), so inert on the
  // three private apps and live the day one gains a map; in no plugin
  // preset. No fixer: the suggestion appends at the END of the map where
  // the house keeps path order — add the line by hand.
  'package-json/require-package-json-export': 'error',
  // The exact-pin doctrine, mechanised for the family packages:
  // `check-pins.sh` polices the two two-channel packages, this
  // rule reaches the three single-channel ones (api-core,
  // melcloud-api, heatzy-api) too. Third-party ranges are caret by
  // habit, not by verdict, so they stay out; `npm:` aliases and
  // `file:` specs are not semver ranges and pass.
  'package-json/restrict-dependency-ranges': [
    'error',
    { forPackages: ['^@olivierzal/'], rangeType: 'pin' },
  ],
  // `eslint-plugin-package-json` 1.9's rule, with an EMPTY allow-list:
  // a dependency is a version here, never a dist-tag — `latest` or
  // `next` would dodge Dependabot's reviewed bump and the exact-pin
  // doctrine alike. Measured 2026-09-22 at zero sites over the eight
  // repositories.
  'package-json/restrict-dist-tags': ['error', { allowed: [] }],
  // See `order-properties`.
  'package-json/sort-collections': 'off',
}

/**
 * The manifest block: `eslint-plugin-package-json`'s two presets and
 * the shared manifest table, then the family's own.
 * @param familyRules - The manifest rules of the calling preset.
 * @returns The config block.
 */
export const packageJsonBlock = (
  familyRules: NonNullable<Config['rules']>,
): ConfigWithExtends => ({
  extends: [packageJsonConfigs.recommended, packageJsonConfigs.stylistic],
  files: ['**/package.json'],
  rules: { ...sharedPackageJsonRules, ...familyRules },
})
