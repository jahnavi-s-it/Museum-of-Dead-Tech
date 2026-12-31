# 🏛️ Museum of Dead Tech

### An interactive archive of forgotten technology.

Every innovation has a story. Every forgotten device has a legacy.

**Museum of Dead Tech** is an interactive digital museum dedicated to the technologies that once shaped our everyday lives. Explore forgotten gadgets, travel through technology's timeline, test your knowledge, and discover how yesterday's innovations became today's memories.

---

## ✨ Features

- **Interactive Archive** — Explore eight historical technology exhibits with search, category filters, and sorting.
- **Technology Timeline** — Discover how technology evolved across different decades.
- **Guess the Gadget** — Test your knowledge with an interactive quiz, hints, and scoring.
- **Then & Now** — Compare older technologies with their modern counterparts using an interactive slider.
- **Memory Wall** — Leave personal memories about technology and explore other visitors' notes.
- **Immersive Experience** — Museum-inspired visuals, animated canvas background, floating particles, and responsive layouts.

## 🖥️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Structure |
| CSS3 | Styling, animations and responsive design |
| JavaScript | Interactivity and application logic |
| Canvas API | Animated background |
| Wikipedia REST API | Exhibit images |
| Google Fonts | Typography |

Built using vanilla HTML, CSS and JavaScript. No frontend framework or package installation required.

## 📂 Project Structure

```text
museum-of-dead-tech/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- A modern web browser
- Git
- Internet connection for external fonts and exhibit images

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
```

2. Navigate to the project directory:

```bash
cd museum-of-dead-tech
```

3. Run the project using a local development server.

Using Python:

```bash
python -m http.server 8000
```

Or use the VS Code Live Server extension.

4. Open:

```text
http://localhost:8000
```

That's it! No additional dependencies or build commands are required.

## 🗃️ Current Exhibit Collection

| Exhibit | Category |
|---|---|
| Film Camera | Photography |
| Pager | Communication |
| Floppy Disk | Storage |
| VHS Cassette | Video |
| Sony Walkman | Audio |
| Compact Disc | Storage |
| Nokia 3310 | Communication |
| Apple iPod | Audio |

## 🤝 Contributing

Contributions, ideas, and improvements are welcome!

If you would like to contribute:

1. Fork this repository.
2. Create a new branch:

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes.
4. Test your changes locally.
5. Commit your work:

```bash
git add .
git commit -m "Add: describe your changes"
```

6. Push your branch:

```bash
git push origin feature/your-feature-name
```

7. Open a Pull Request explaining what you changed and why.

### Contribution Ideas

- Add more forgotten technology exhibits.
- Improve historical information and references.
- Introduce new quiz questions.
- Add more Then & Now comparisons.
- Improve accessibility and keyboard navigation.
- Fix bugs and improve responsive layouts.

Please keep contributions focused and make sure existing features continue to work.

## 📝 Notes

- Memory Wall entries are saved using browser `localStorage`.
- Entries are not uploaded to a server or shared across devices.
- Up to 30 memories are stored locally in a browser.
- Exhibit information is currently maintained in `script.js`.
- Images are retrieved through the Wikipedia REST API, with placeholders when unavailable.

## 🔮 Future Improvements

- Expand the archive with more historical exhibits.
- Introduce additional quiz categories and difficulty levels.
- Improve accessibility and keyboard navigation.
- Explore a shared memory wall with backend storage and moderation.

## 📜 License

A license has not yet been selected for this project. Reuse, modification, and redistribution permissions will be clarified when an open-source license is added.

---

**Technology changes. Memories remain.**

If you find this project interesting, consider starring the repository ⭐
