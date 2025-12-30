# Design System for Todo Web Application

## Overview
This document outlines the design system and consistent UI patterns used throughout the Todo Web Application.

## Spacing System
- Base unit: 4px
- Spacing scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px
- Use Tailwind classes: `space-*`, `p*`, `m*`, `gap-*`

## Typography
- Base font size: 16px
- Line height: 1.5 (24px)
- Font family: System font stack (Tailwind's default)

### Heading Sizes
- h1: `text-4xl` (36px)
- h2: `text-3xl` (30px)
- h3: `text-2xl` (24px)
- h4: `text-xl` (20px)
- h5: `text-lg` (18px)
- h6: `text-base` (16px)

### Text Sizes
- xs: `text-xs` (12px)
- sm: `text-sm` (14px)
- base: `text-base` (16px)
- lg: `text-lg` (18px)
- xl: `text-xl` (20px)

## Color Palette
- Primary: blue-500, blue-600, blue-700
- Secondary: gray-500, gray-600, gray-700
- Success: green-500, green-600
- Warning: yellow-500, yellow-600
- Danger: red-500, red-600
- Background: white, gray-50, gray-100
- Text: gray-900, gray-700, gray-600, gray-500
- Border: gray-200, gray-300

### Dark Mode
- Background: gray-800, gray-900
- Text: white, gray-100, gray-200, gray-300
- Border: gray-600, gray-700

## Border Radius
- Small elements: `rounded-lg` (8px)
- Medium elements: `rounded-xl` (12px)
- Large elements: `rounded-2xl` (16px)

## Shadows
- Default: `shadow` (0 1px 3px 0 rgba(0, 0, 0, 0.1))
- Hover: `shadow-lg` (0 10px 15px -3px rgba(0, 0, 0, 0.1))
- Card hover: `shadow-xl` (0 20px 25px -5px rgba(0, 0, 0, 0.1))

## Buttons
### Variants
- Primary: `bg-blue-600 text-white hover:bg-blue-700 border border-blue-600`
- Secondary: `bg-gray-600 text-white hover:bg-gray-700 border border-gray-600`
- Outline: `border border-gray-300 dark:border-gray-600 bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-900 dark:text-white`
- Ghost: `hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white`
- Link: `underline-offset-4 hover:underline text-blue-600 dark:text-blue-400 bg-transparent border-none`
- Gradient: `bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:opacity-90 border border-transparent shadow-lg hover:shadow-xl`

### Sizes
- Small: `h-9 px-3 text-xs rounded-lg`
- Medium: `h-10 px-4 py-2 text-sm rounded-lg`
- Large: `h-12 px-6 text-base rounded-xl`

## Transitions
- Duration: `duration-300` (300ms)
- Easing: `ease-in-out`
- Properties: `transition-all` for multiple properties

## Component Consistency Guidelines

### Input Fields
- Border: `border-gray-300 dark:border-gray-600`
- Background: `bg-white dark:bg-gray-700`
- Text: `text-gray-900 dark:text-white`
- Focus: `focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`
- Border radius: `rounded-lg`
- Padding: `px-3 py-2`

### Cards
- Border: `border-gray-200 dark:border-gray-700`
- Background: `bg-white dark:bg-gray-900`
- Border radius: `rounded-xl`
- Shadow: `shadow-lg`
- Padding: `p-6`
- Hover effect: `whileHover={{ scale: 1.02, shadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}`

### Modals/Popups
- Border radius: `rounded-xl`
- Shadow: `shadow-xl`
- Border: `border-gray-200 dark:border-gray-700`
- Background: `bg-white dark:bg-gray-800`

## Animation Guidelines
- Use Framer Motion for complex animations
- Keep duration between 200-500ms
- Use spring physics for interactive elements
- Use linear timing for progress indicators
- Always include appropriate exit animations

## Responsive Design
- Mobile: 0px and up (base styles)
- Tablet: 640px and up (`sm:` prefix)
- Desktop: 768px and up (`md:` prefix)
- Large Desktop: 1024px and up (`lg:` prefix)

## Accessibility
- Always include focus states: `focus:outline-none focus:ring-2 focus:ring-blue-500`
- Use semantic HTML elements
- Include proper ARIA attributes
- Ensure sufficient color contrast (4.5:1 for normal text)
- Make interactive elements keyboard accessible