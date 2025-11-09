export class Book {
  constructor({title, author, pages, status, price = 0, pagesRead = 0, format, suggestedBy = ''} = {}){
    this.id = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    this.title = title || '';
    this.author = author || '';
    this.pages = Number(pages) || 0;
    this.status = status || 'Want to read';
    this.price = Number(price) || 0;
    this.pagesRead = Number(pagesRead) || 0;
    // ensure pagesRead <= pages
    if(this.pages > 0 && this.pagesRead > this.pages) this.pagesRead = this.pages;
    this.format = format || 'Print';
    this.suggestedBy = suggestedBy || '';
    this.finished = Boolean(this.pages > 0 && this.pagesRead >= this.pages);
  }

  // returns percentage (0-100) as an integer
  currentlyAt(){
    if(!this.pages || this.pages === 0) return 0;
    return Math.round((this.pagesRead / this.pages) * 100);
  }

  // Remove this book object from an array of books (mutates the array)
  deleteBook(booksArray){
    const idx = booksArray.findIndex(b => b.id === this.id);
    if(idx !== -1){
      booksArray.splice(idx, 1);
      return true;
    }
    return false;
  }
}
