# Sort CSS

This extension allows you to sort css properties in your CSS, SCSS, LESS files, as well as inside `<style>` tags in HTML, Vue, Svelte and Astro files.

## Features

### Sort Using Shortcut

Shortcut on MacOs: `option` + `s` and on Windows/Linux: `alt` + `s`

![Sort Using Sortcut](images/sort_using_shortcut.gif)

### Sort Using Command Palette

![Sort Using Command Palette](images/sort_using_command_palette.gif)

### Sort On Save

This will sort the file whenever you save a css/scss/less file or any HTML/Vue/Svelte/Astro file containing style tags.
![Sort On Save](images/sort_on_save.gif)

### Sort Selection

![Sort Selection](images/sort_selection.gif)

## Extension Settings

This extension contributes the following settings:

- `sortcss.sortOnSave`: Enable or disable sorting on save (default: `false`).
- `sortcss.sortingStrategy`: Choose sorting strategy from `concentric-css`, `alphabetical`, `smacss`, `frakto` or `manual` (default: `concentric-css`).
- `sortcss.ignoredFiles`: Ignore files or path. Example: `[ 'sample.css', 'src' ]`
- `sortcss.manualOrder`: List property names to place first, in order, with any sorting strategy.

### Manual Ordering

Add these settings to `settings.json` to keep `all: unset` first and sort the remaining properties with Frakto.

```json
{
  "sortcss.sortingStrategy": "frakto",
  "sortcss.manualOrder": ["all"]
}
```

Use exact property names without values. For example, `["all", "position"]` puts `all` first and `position` second when both are present.

With `"sortcss.sortingStrategy": "manual"`, unlisted properties keep their original order after the listed ones.

> Your list stays active when you switch strategies. Set `sortcss.manualOrder` to `[]` to clear it.

## Supported File Types

- CSS (.css)
- SCSS (.scss)
- LESS (.less)
- HTML (.html) - CSS within `<style>` tags
- Vue (.vue) - CSS within `<style>` tags
- Svelte (.svelte) - CSS within `<style>` tags
- Astro (.astro) - CSS within `<style>` tags
