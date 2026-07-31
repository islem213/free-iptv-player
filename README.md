# 📺 Free IPTV Player

A modern, lightweight, browser-based IPTV player built with **HTML**, **CSS**, and **JavaScript**.

This project loads remote **M3U** playlists, organizes channels by category, provides live search, and plays HLS streams directly in the browser using **HLS.js** and **Plyr**.

---

## ✨ Features

- 📡 Load remote M3U playlists
- 📺 Built-in HLS video player
- 🔍 Live channel search
- 📂 Channels grouped by category
- ⭐ Favorite channels (saved in Local Storage)
- 📱 Responsive design
- 🎨 Modern Bootstrap 5 interface
- ⚡ Lightweight and fast
- 🌐 No backend required (for CORS-enabled playlists)

---

## 🚀 Demo

Coming soon...

---

## 🛠️ Built With

- HTML5
- CSS3
- JavaScript (ES6)
- Bootstrap 5
- Bootstrap Icons
- HLS.js
- Plyr

---

## 📂 Project Structure

```text
free-iptv-player/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/
└── README.md
```

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/islem213/free-iptv-player.git
```

### Navigate to the project

```bash
cd free-iptv-player
```

### Run locally

Open the project using a local web server such as:

- XAMPP
- WAMP
- Laragon
- VS Code Live Server

Example:

```
http://localhost/free-iptv-player/
```

---

## 📺 Supported Playlists

Supports standard **M3U** playlists.

Example playlist:

```
https://iptv-org.github.io/iptv/index.m3u
```

You can also load playlists by:

- 📂 Category
- 🌍 Country

---

## ⭐ Favorites

Favorite channels are automatically saved in your browser using **Local Storage**.

No login required.

---

## 🌐 Browser Support

- ✅ Google Chrome
- ✅ Microsoft Edge
- ✅ Mozilla Firefox
- ✅ Safari
- ✅ Brave

---

## ⚠️ Notes

- Some IPTV providers block cross-origin requests (CORS). In those cases, a backend proxy is required.
- Playback depends on stream availability.
- This project **does not host or redistribute** any TV channels.
- It is intended as an IPTV playlist viewer/player for publicly available or user-provided playlists.

---

## 🗺️ Roadmap

- [x] M3U Playlist Support
- [x] HLS Playback
- [x] Live Search
- [x] Favorites
- [x] Category Playlists
- [x] Country Playlists
- [ ] Recently Watched
- [ ] Dark Mode Toggle
- [ ] Collapsible Categories
- [ ] Playlist Upload (.m3u)
- [ ] Playlist URL Import
- [ ] EPG (TV Guide)
- [ ] Multi-Playlist Manager
- [ ] Virtual Scrolling
- [ ] Picture-in-Picture
- [ ] Progressive Web App (PWA)

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/my-feature
```

3. Commit your changes.

```bash
git commit -m "Add my feature"
```

4. Push your branch.

```bash
git push origin feature/my-feature
```

5. Open a Pull Request.

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 🙏 Acknowledgements

This project makes use of the following open-source projects:

- IPTV-org
- HLS.js
- Plyr
- Bootstrap
- Bootstrap Icons

---

## ⭐ Show Your Support

If you found this project useful, please consider giving it a **⭐ Star** on GitHub. It helps the project grow and motivates future development.
