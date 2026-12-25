/* UI Design & Design Systems track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Visual foundations',
      rows: [
        ['Visual hierarchy', 'Size → weight and colour → space → position decide what is read first'],
        ['Primary action', 'One filled button per view; other actions use outline or text styles'],
        ['Squint test', 'Blur the design: the heading and main action should still stand out'],
        ['Spacing scale', '4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px; gap inside a group < gap between groups'],
        ['12-column grid', 'Column = (container − 11 gutters) ÷ 12; 1200 / 24 px gutters → 78 px columns'],
        ['Type scale', 'Base × ratio per step: 16 × 1.25 → 16 · 20 · 25 · 31 · 39 px; body line length about 45–75 characters']
      ]
    },
    {
      h: 'Colour and accessibility',
      rows: [
        ['Contrast ratio', '(lighter + 0.05) ÷ (darker + 0.05), from 1:1 to 21:1 (WCAG relative luminance)'],
        ['WCAG AA text', '≥ 4.5:1 normal text · ≥ 3:1 large text · ≥ 3:1 icons, borders, focus rings'],
        ['Not colour alone', 'Errors and states use text and an icon as well as colour'],
        ['Keyboard', 'Logical Tab order, visible focus, Enter/Space on buttons, Esc closes dialogs'],
        ['Names', 'Visible linked labels; icon-only buttons get aria-label; native elements first'],
        ['Target size', 'WCAG 2.2: at least 24 × 24 CSS px; Apple 44 pt and Material 48 dp suggest more']
      ]
    },
    {
      h: 'Components and tokens',
      rows: [
        ['Component', 'Fixed anatomy + props (variant, size, state, icon); design every state'],
        ['States', 'default · hover · focus · pressed · disabled · loading'],
        ['Atomic design', 'atoms → molecules → organisms → templates → pages'],
        ['Token tiers', 'Primitive (blue-600) → semantic (color.action.primary) → component (button.primary.bg)'],
        ['Token format', 'DTCG JSON with $type and $value; references in { }; a build step writes CSS, iOS, Android'],
        ['Naming', 'By purpose, not look: ✓ color.text.danger ✗ red-text']
      ]
    },
    {
      h: 'Layout, theming and scale',
      rows: [
        ['Mobile first', 'Start at 360 px (1 column), add breakpoints such as 768 (2) and 1280 (4) when content needs them'],
        ['Card width', '(width − 2 × margin − (columns − 1) × gutter) ÷ columns'],
        ['Reflow', 'Content works at 320 CSS px wide (1280 px at 400% zoom) without sideways scrolling'],
        ['Container query', 'A component adapts to its parent’s width, not the viewport'],
        ['Theme', 'A set of values for semantic tokens; dark mode remaps action colours and re-checks contrast'],
        ['Brand limits', 'Brands change palette, font, radius; spacing, behaviour and focus stay fixed']
      ]
    },
    {
      h: 'Governance and adoption',
      rows: [
        ['Semantic versioning', 'PATCH = fix · MINOR = new, nothing breaks · MAJOR = breaking change'],
        ['Deprecation', 'Warn → migration guide (and script) → remove in the next major'],
        ['Adoption', 'System instances ÷ all UI instances, per team and overall'],
        ['Team models', 'Central · federated (teams contribute) · hybrid'],
        ['Audit', 'Inventory → group → consolidate → prioritise by usage → plan'],
        ['Vendors (Japan)', 'Name the system and version in 基本設計書 and the 検収 checklist; pin versions; JP/EN docs']
      ]
    },
    {
      h: 'Japanese UI',
      rows: [
        ['Fonts', 'Hiragino (Apple), Yu Gothic / Meiryo (Windows), Noto Sans JP; set lang="ja"'],
        ['Line height', 'Body text around 1.7–1.8; emphasis with bold or colour, not italics'],
        ['禁則処理', 'No 。、」 at the start of a line; CSS line-break: strict'],
        ['Forms', '姓 · 名 (family first) + フリガナ; 〒 postal code fills the address; accept 全角 and 半角'],
        ['Formats', '2026年12月25日（金）; 令和8年 in some official forms; yen without decimals, tax-inclusive prices'],
        ['Rules', 'JIS X 8341-3:2016; reasonable accommodation required from April 2024 (education only: check official sources)']
      ]
    }
  ],
  project: {
    title: 'Build a Mini Design System for a Booking App',
    intro: 'You will turn a small, inconsistent booking UI for a fictional ryokan chain, “Hanabi Stays”, into a mini design system: tokens, three components and two themes. At the end you hand over a one-page system doc that another team could build from.',
    steps: [
      '<b>Audit.</b> Draw or screenshot 3 screens (search, results, booking form). List every button style, colour, font size and gap you used, with counts.',
      '<b>Foundations.</b> Choose a spacing scale (4 or 8 px base), a type scale (base 16, one ratio) and a palette. Write them as primitive tokens.',
      '<b>Semantic tokens.</b> Map purposes to primitives: surface, text, text-muted, action.primary, action.primary-hover, text.on-action, danger, border, focus.',
      '<b>Check contrast.</b> Compute the ratio of every text/background pair and the focus ring; fix any pair below 4.5:1 (text) or 3:1 (UI).',
      '<b>Components.</b> Specify Button (variant, size, all 6 states), TextField (label, hint, error) and Card. Give each an anatomy with numbers from your scales.',
      '<b>Dark theme.</b> Remap the semantic tokens for dark mode and re-check every pair.',
      '<b>Japanese check.</b> Put Japanese copy into the booking form: 姓 · 名, フリガナ, 〒 postal code, date as 年月日; adjust widths and line height.',
      '<b>Rebuild and document.</b> Rebuild the 3 screens with only your tokens and components. Write the one-page doc: tokens table, component props, do/don’t, version 1.0.0.'
    ],
    starter: [
      '# Hanabi Stays · mini design system v1.0.0',
      '',
      '## Audit (before)',
      'button styles: _  · colours: _  · font sizes: _  · gaps: _',
      '',
      '## Primitive tokens',
      'space: 4 8 12 16 24 32 48 64',
      'type: 16 20 25 31 39   (base 16 × 1.25)',
      'color.blue-600: #2563EB   color.gray-900: #111827   color.white: #FFFFFF',
      '',
      '## Semantic tokens (light | dark)',
      'color.surface.default:  {white}    | {gray-900}',
      'color.text.default:     {gray-900} | ...',
      'color.action.primary:   {blue-600} | ...',
      '',
      '## Contrast checks',
      'text on surface: _ : 1   link on surface: _ : 1   label on button: _ : 1',
      '',
      '## Components',
      'Button   variant: primary | secondary | ghost | danger   size: sm | md | lg',
      '         states: default hover focus pressed disabled loading',
      'TextField  label · hint · error (text + icon) · full-width digits accepted',
      'Card       image · title · meta · price · action'
    ].join('\n'),
    lang: 'notes',
    done: [
      'The audit lists counts before and after (for example 9 button styles → 4).',
      'Every colour, size and gap on the rebuilt screens comes from a token.',
      'All text pairs reach at least 4.5:1 and the focus ring at least 3:1, in light and dark.',
      'Button has all 6 states specified; TextField shows an error with text and an icon.',
      'The booking form works with Japanese names, a postal code and a 年月日 date.',
      'A one-page doc lists tokens, component props, do/don’t and the version number.'
    ],
    stretch: [
      'Write the tokens as DTCG-style JSON and generate CSS custom properties from them with a small script.',
      'Add a second brand theme and run all contrast checks for 2 brands × 2 modes.',
      'Write a changelog entry for version 1.1.0 that adds a “link” Button variant, and a deprecation note for one old prop.'
    ]
  }
};
