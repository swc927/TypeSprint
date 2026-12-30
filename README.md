# Type Sprint SWC

A fast and elegant typing trainer that builds a real skill used every day. Improve speed, accuracy and focus with a beautiful glow aesthetic.

## Features

- Two modes
  - Time Attack sixty seconds
  - Zen fifty words
- Live WPM and accuracy
- Streak tracker and best score saved locally
- Keyboard friendly with a custom caret and gentle glow
- Works offline once cached by your browser

## How to run

Open `index.html` in a browser.

## How to push to GitHub step by step

1. Create a new folder on your machine and place these files inside.
2. Open the folder in your terminal.
3. Initialise a repo and commit.
   ```bash
   git init
   git add .
   git commit -m "First commit Type Sprint SWC"
   ```
4. Create a new empty repo on GitHub. Copy its remote URL.
5. Link your local repo to GitHub and push.
   ```bash
   git branch -M main
   git remote add origin https://github.com/your-username/type-sprint-swc.git
   git push -u origin main
   ```

### Enable GitHub Pages optional

1. In GitHub go to Settings, then Pages.
2. Source: select Deploy from a branch.
3. Select branch `main` and folder `/root`.
4. Save. After a minute your game will be live at the Pages URL.

## Gameplay tips

- Look ahead to the next word while finishing the current one.
- Keep posture relaxed and wrists neutral.
- Small daily sessions beat long sporadic marathons.

## License

MIT

## Tool update

Calculate time left from a deadline to avoid timer drift and ignore composition keystrokes.
