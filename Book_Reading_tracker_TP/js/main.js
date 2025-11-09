import { Book } from './book.js';

const storageKey = 'book_tracker_books_v1';
let books = [];

const form = document.getElementById('book-form');
const booksList = document.getElementById('books-list');
const totalFinishedEl = document.getElementById('total-finished');
const totalPagesReadEl = document.getElementById('total-pages-read');

function save(){
  localStorage.setItem(storageKey, JSON.stringify(books));
}

function load(){
  const raw = localStorage.getItem(storageKey);
  if(raw){
    try{
      const arr = JSON.parse(raw);
      // rehydrate into Book instances
      books = arr.map(a => new Book(a));
    }catch(e){
      books = [];
    }
  }
}

function render(){
  booksList.innerHTML = '';
  let totalFinished = 0;
  let totalPagesRead = 0;

  if(books.length === 0){
    booksList.innerHTML = '<div class="p-4 text-gray-600">No books yet. Add one using the form above.</div>';
  }

  books.forEach(book => {
    // ensure finished flag is correct
    book.finished = Boolean(book.pages > 0 && book.pagesRead >= book.pages);
    if(book.finished) totalFinished += 1;
    totalPagesRead += Number(book.pagesRead) || 0;

    const card = document.createElement('div');
    card.className = 'border rounded p-4 bg-white flex items-start justify-between gap-4';

    const left = document.createElement('div');
    left.className = 'flex-1';
    left.innerHTML = `
      <div class="text-lg font-semibold">${escapeHtml(book.title)} <span class="text-sm text-gray-500">by ${escapeHtml(book.author)}</span></div>
      <div class="text-sm text-gray-600">${book.pages} pages &middot; Format: ${escapeHtml(book.format)} &middot; Status: ${escapeHtml(book.status)}</div>
      <div class="mt-2 text-sm">Suggested by: ${escapeHtml(book.suggestedBy || '-')}</div>
      <div class="mt-2 w-full bg-gray-100 h-3 rounded overflow-hidden">
        <div style="width:${book.currentlyAt()}%" class="h-3 bg-green-500"></div>
      </div>
      <div class="text-xs text-gray-500 mt-1">${book.currentlyAt()}% (${book.pagesRead}/${book.pages})</div>
    `;

    const right = document.createElement('div');
    right.className = 'flex flex-col gap-2 items-end';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'px-3 py-1 bg-red-600 text-white rounded text-sm';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
      book.deleteBook(books);
      save();
      render();
    });

    const editProgressBtn = document.createElement('button');
    editProgressBtn.className = 'px-3 py-1 bg-blue-600 text-white rounded text-sm';
    editProgressBtn.textContent = '++ Read 1 page';
    editProgressBtn.addEventListener('click', () => {
      if(book.pagesRead < book.pages){
        book.pagesRead = Math.min(book.pages, book.pagesRead + 1);
        book.finished = book.pagesRead >= book.pages;
        save();
        render();
      }
    });

    right.appendChild(editProgressBtn);
    right.appendChild(deleteBtn);

    card.appendChild(left);
    card.appendChild(right);

    booksList.appendChild(card);
  });

  totalFinishedEl.textContent = totalFinished.toString();
  totalPagesReadEl.textContent = totalPagesRead.toString();
}

function escapeHtml(str){
  if(!str && str !== 0) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const obj = {
    title: data.get('title') || document.getElementById('title').value,
    author: data.get('author') || document.getElementById('author').value,
    pages: Number(document.getElementById('pages').value),
    pagesRead: Number(document.getElementById('pagesRead').value),
    status: document.getElementById('status').value,
    format: document.getElementById('format').value,
    price: Number(document.getElementById('price').value),
    suggestedBy: document.getElementById('suggestedBy').value
  };

  const book = new Book(obj);
  // finished is already set in constructor
  books.push(book);
  save();
  render();
  form.reset();
  // set pagesRead back to 0 default
  document.getElementById('pagesRead').value = 0;
});

// initial load
load();
render();
