# Book Reading Tracker - TP1

A static frontend project that lets you register books and track progress locally in the browser (localStorage). It uses Tailwind CSS for styling.

Files:
- `index.html` - main HTML page with the registration form and listing
- `js/book.js` - ES module exporting `Book` class (constructor, currentlyAt, deleteBook)
- `js/main.js` - frontend logic to persist books in `localStorage`, render list and summary

How to use:
1. Open `index.html` in your browser (no server required).
2. Fill the form and add books.

Notes:
- `finished` is automatically set to true when `pagesRead` >= `pages`.
- This TP is a client-side demo and stores data in `localStorage`.
