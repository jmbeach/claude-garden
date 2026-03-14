# dark-mode-theme Specification

## Purpose

Theme toggle with dark mode support, localStorage persistence, and system preference detection for the Claude Garden dashboard.

## Requirements

### Requirement: Theme toggle

The application SHALL provide a toggle button in the header that switches between light and dark modes.

#### Scenario: Toggle to dark mode

- **WHEN** the user clicks the theme toggle while in light mode
- **THEN** the application SHALL switch to dark mode and display a sun icon (indicating "click to switch to light")

#### Scenario: Toggle to light mode

- **WHEN** the user clicks the theme toggle while in dark mode
- **THEN** the application SHALL switch to light mode and display a moon icon (indicating "click to switch to dark")

### Requirement: Theme persistence

The application SHALL persist the user's theme preference across sessions.

#### Scenario: Preference saved

- **WHEN** the user toggles the theme
- **THEN** the preference SHALL be stored in localStorage under the key `claude-garden-theme`

#### Scenario: Preference restored

- **WHEN** the user reloads the application with a stored theme preference
- **THEN** the application SHALL apply the stored theme without flash of wrong theme

### Requirement: System preference detection

The application SHALL respect the user's operating system color scheme preference when no explicit choice has been stored.

#### Scenario: System prefers dark

- **WHEN** the user opens the application for the first time and their OS is set to dark mode
- **THEN** the application SHALL default to dark mode

#### Scenario: System prefers light

- **WHEN** the user opens the application for the first time and their OS is set to light mode
- **THEN** the application SHALL default to light mode

#### Scenario: System preference changes

- **WHEN** the user has no stored preference and their OS color scheme changes
- **THEN** the application SHALL follow the updated system preference in real time

### Requirement: Dark color palette

The application SHALL render a dark color palette when dark mode is active.

#### Scenario: Dark body background

- **WHEN** dark mode is active
- **THEN** the body background SHALL use a dark color instead of the light cream (#fdf6e3)

#### Scenario: Dark card backgrounds

- **WHEN** dark mode is active
- **THEN** card/tile backgrounds SHALL use dark semi-transparent backgrounds instead of white glass (bg-white/85)

#### Scenario: Dark text colors

- **WHEN** dark mode is active
- **THEN** primary text SHALL be light (stone-100) and secondary text SHALL be stone-400

#### Scenario: Dark header

- **WHEN** dark mode is active
- **THEN** the header SHALL use a dark semi-transparent background with backdrop blur

### Requirement: Status indicator visibility

All session state color indicators SHALL remain clearly distinguishable in dark mode.

#### Scenario: Status colors in dark mode

- **WHEN** dark mode is active and sessions are displayed
- **THEN** the state indicators (active→green, idle→gray, waiting_for_user→amber, waiting_for_permission→orange) SHALL be visible and distinguishable against the dark background

### Requirement: SVG decoration adaptation

Decorative SVG flowers SHALL be visually adapted for dark mode backgrounds.

#### Scenario: Flower colors in dark mode

- **WHEN** dark mode is active
- **THEN** inline SVG flower fill colors SHALL be adjusted to lighter variants for visibility on dark backgrounds

### Requirement: Token input dark styling

The token input form SHALL be styled appropriately for dark mode.

#### Scenario: Token form in dark mode

- **WHEN** dark mode is active and the token input form is displayed
- **THEN** the form inputs, labels, and buttons SHALL use dark-appropriate colors and maintain readability
