---
name: Entity Technologies
colors:
  surface: '#f8f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f8f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#43474b'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#73787b'
  outline-variant: '#c3c7cb'
  surface-tint: '#50616c'
  primary: '#04151f'
  on-primary: '#ffffff'
  primary-container: '#192a34'
  on-primary-container: '#80919e'
  inverse-primary: '#b7c9d6'
  secondary: '#0061a5'
  on-secondary: '#ffffff'
  secondary-container: '#65afff'
  on-secondary-container: '#004172'
  tertiary: '#0b1519'
  on-tertiary: '#ffffff'
  tertiary-container: '#20292e'
  on-tertiary-container: '#869097'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d3e5f3'
  primary-fixed-dim: '#b7c9d6'
  on-primary-fixed: '#0c1d27'
  on-primary-fixed-variant: '#384954'
  secondary-fixed: '#d2e4ff'
  secondary-fixed-dim: '#9fcaff'
  on-secondary-fixed: '#001d36'
  on-secondary-fixed-variant: '#00497e'
  tertiary-fixed: '#dae4eb'
  tertiary-fixed-dim: '#bec8cf'
  on-tertiary-fixed: '#131d22'
  on-tertiary-fixed-variant: '#3e484e'
  background: '#f8f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-xl:
    fontFamily: Manrope
    fontSize: 64px
    fontWeight: '700'
    lineHeight: 70px
    letterSpacing: -0.03em
  display-xl-mobile:
    fontFamily: Manrope
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Manrope
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 50px
    letterSpacing: -0.025em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-sm:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.015em
  title-md:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 5rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  space-section: 6rem
  space-section-lg: 7.5rem
---

## Brand & Style

This design system establishes a premium corporate and engineering identity for a British technology company specialising in Access Control, Cloud Solutions, and IT Infrastructure. The target audience comprises enterprise IT directors, facilities and security architects, and technical decision-makers who value reliability, clarity, and measurable engineering rigour.

The visual language blends **Corporate / Modern** structure with **Minimalism** and architectural precision. Generous whitespace, disciplined editorial typography, and restrained technical accents evoke calm authority, trustworthiness, and operational clarity. Every surface, border, and typographic proportion is calibrated to communicate precision engineering without visual noise.

## Colors

The palette is anchored in a high-contrast light mode that pairs architectural graphite with a focused technical blue:

- **Primary Graphite (`#192A34`):** Used for primary headings, high-contrast UI elements, and dark feature sections.
- **Brand Blue (`#006DB8`):** Reserved for primary actions, interactive links, technical accents, and active states.
- **Light Blue (`#EAF4FB`):** Applied to subtle highlights, informational callouts, and active selection tints.
- **Neutral Surface (`#F5F7F9`):** Used for alternating content sections and secondary containers to create quiet visual rhythm against the dominant `#FFFFFF` canvas.
- **Supporting Text (`#586773`):** Used for secondary body copy, metadata, and captions.
- **Subtle Borders (`#DFE5EB`):** Used for structural dividers, card outlines, and input borders.

## Typography

The typographic hierarchy pairs **Manrope** for editorial, architectural headlines with **Inter** for crisp, highly legible body copy and interface labels.

- **Headings (`Manrope`):** Oversized hero titles and section headings use tight negative letter-spacing (`-0.015em` to `-0.03em`) and confident semi-bold to bold weights (`600`–`700`). On mobile viewports, display and large headline roles step down to `36px` and `30px` respectively to preserve proportion and readability.
- **Body & Labels (`Inter`):** Body copy maintains generous line-height (`1.5x`–`1.625x`) for effortless scanning of technical specifications. Small labels use subtle positive tracking (`0.04em`) for uppercase category tags and technical metadata.

## Layout & Spacing

The layout uses a **fixed-max fluid grid** anchored to a `1440px` desktop canvas with a `1280px` maximum content width, centred with `80px` (`5rem`) outer margins on desktop.

- **Grid Structure:** A 12-column grid with `24px` (`1.5rem`) gutters on desktop, adapting to an 8-column grid on tablet (`768px`–`1199px`) and a 4-column grid on mobile (`<768px`) with `20px` (`1.25rem`) outer margins.
- **Vertical Rhythm:** Alternating white (`#FFFFFF`) and neutral (`#F5F7F9`) sections are separated by generous `96px` (`6rem`) to `120px` (`7.5rem`) vertical padding, creating an unhurried, editorial cadence.
- **Component Spacing:** Internal component padding and element gaps follow the `space-xs` (`4px`) through `space-xl` (`40px`) scale.

## Elevation & Depth

Visual hierarchy relies primarily on **low-contrast outlines** and **tonal layers**, supplemented by minimal ambient shadows only when elements float above the canvas.

- **Surface Separation:** Cards and containers sit cleanly on `#FFFFFF` or `#F5F7F9` backgrounds, defined by crisp `1px` borders in `#DFE5EB` rather than heavy drop shadows.
- **Minimal Shadows:** Interactive cards on hover, dropdown menus, and modals use a subtle, diffused shadow (`0 8px 24px rgba(25, 42, 52, 0.06)`) tinted with Primary Graphite (`#192A34`) to maintain architectural restraint.

## Shapes

The shape language balances engineered precision with modern approachability, using refined border radii between `6px` and `12px`:

- **Small Elements (`6px` / `0.375rem`):** Applied to buttons, input fields, checkboxes, and compact badges.
- **Medium Containers (`8px` / `0.5rem`):** Applied to standard cards, dropdowns, and callout banners.
- **Large Containers (`12px` / `0.75rem`):** Applied to feature panels, modal dialogs, and media containers.

## Components

All components use crisp `1.5px` stroke, line-based iconography and adhere strictly to the `#192A34`, `#006DB8`, and `#DFE5EB` token hierarchy.

- **Buttons:** Primary buttons use `#006DB8` fill with `#FFFFFF` text, `6px` radius, and `12px 24px` padding; hover states darken slightly to `#005896`. Secondary buttons use `#FFFFFF` fill, `1px solid #DFE5EB` border, and `#192A34` text.
- **Chips & Tags:** Technical category tags use `#EAF4FB` background with `#006DB8` text in `label-sm`, `6px` radius, and `4px 10px` padding.
- **Input Fields:** `44px` height, `#FFFFFF` background, `1px solid #DFE5EB` border, `6px` radius, and `#192A34` text. Focus states apply a `1px solid #006DB8` border with a subtle `3px` `#EAF4FB` outer ring.
- **Checkboxes & Radio Buttons:** `18px` controls with `1.5px` `#DFE5EB` borders; checked states fill with `#006DB8` and crisp white indicators.
- **Cards:** `#FFFFFF` surface, `1px solid #DFE5EB` border, `8px`–`12px` radius, and `24px`–`32px` internal padding. Interactive cards transition smoothly to a subtle `#192A34` (6% opacity) shadow on hover.
- **Lists & Specification Tables:** Clean horizontal rows separated by `1px solid #DFE5EB` dividers, pairing `#586773` labels with `#192A34` values for technical data clarity.
- **Domain-Specific Components:** Include **Architecture Feature Blocks** (dark `#192A34` sections with `#FFFFFF` typography and `#006DB8` line icons) and **Service Status / Compliance Badges** for Access Control and Cloud InfrastructureSLAs.