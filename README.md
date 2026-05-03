# FreeAPI YouTube Videos Listing UI

A responsive YouTube-style video browsing interface built with React and Vite for the Web Dev Cohort 2026 assignment.

## Features

- Fetches video data from the public FreeAPI endpoint.
- Displays a featured video section and a responsive grid of video cards.
- Includes video metadata such as channel name, view count, publish time, and duration.
- Uses expandable description panels so each video keeps its description attached to the card.
- Fully responsive layout with a polished dark cinematic theme.

## Tech Stack

- React 19
- Vite
- Plain CSS

## API Used

`https://api.freeapi.app/api/v1/public/youtube/videos`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
src/
	App.jsx      # Data fetching and UI rendering
	App.css      # Component styles
	index.css    # Global styles
	main.jsx     # App entry point
```

## Notes

- The app uses the public API response directly and normalizes the nested video payload before rendering.
- Description content is shown inside an expandable details panel on each card.
