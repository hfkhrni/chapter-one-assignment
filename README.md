# Chapter One Assignment

This is an [Expo](https://expo.dev) project that uses [Bun](https://bun.com/package-manager) for package management.

## Get started

1. Install dependencies

   ```bash
   bun install
   ```

2. Start the app

   ```bash
   bunx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go)

In the process, I used Expo Go and development builds.

## Implemented Features

### Required Features

1. **Task Management**: Add, edit, delete tasks with title and description fields
2. **Task Completion**: Mark tasks as complete/incomplete with visual indicators (checkmark icons and strikethrough text)

### Additional Features

3. **Tagging System**: Multi-tag support with color-coded chips and space/backspace UX for fast tagging
4. **Search Functionality**: Real-time search with debouncing, tag-priority search (exact/partial match), text search (title/description), and explicit tag search with "#" prefix
5. **UI/UX Features**: Dark/light theme support, animated modal, floating action button (FAB) for adding tasks, task counters, empty states, and keyboard handling
6. **Visual Design**: Color-coded tags with consistent hashing algorithm, contrast-aware text colors, and Ionicons integration

## Implementation Details

**Technology Stack:**

- React Native with Expo Router framework
- TypeScript for type safety
- Component-based architecture with reusable components (TaskInput, TaskItem, TagChip, themed components)

**State Management:**

- React hooks (useState, useEffect, useMemo) for local state management
- Component state used to store tasks as per requirements (would prefer app storage for persistence between sessions)

**Search Implementation:**

- Advanced search with 200ms debouncing for performance optimization
- Tag-priority search algorithm: exact tag matches > partial tag matches > text content matches
- Explicit tag search support using "#" prefix
- Real-time filtering with memoized results

**Tag System:**

- Custom tag color algorithm using hash function for consistent color assignment
- 10-color palette with automatic contrast calculation for text readability
- Unconventional UX: space key creates tags, backspace on empty input removes last tag

**UI/UX Features:**

- React Native Animated API for smooth modal transitions
- Custom theme system with useThemeColor hook for dark/light mode support
- Floating action button (FAB) with shadow effects
