import React from 'react';
import { Edit, Trash2 } from 'lucide-react';

const BookCard = ({
  book, 
  userRole, 
  handleReserveBook,
  openModal,
  handleDeleteBook
}) => {
  return (
    <div className="card">
      <h3 className="card-title">{book.title}</h3>
      <p className="card-subtitle">{book.author}</p>
      <div className="flex justify-between items-center text-sm text-secondary mb-2">
        <p className="card-text">Category: {book.category}</p>
        <span className="badge badge-success">available</span>
      </div>
      <p className="card-text mb-4">Available: {book.available_copies}/{book.total_copies}</p>
      <div className="flex gap-2 mt-auto">
        {userRole === 'member' && book.available_copies > 0 && (
          <button
            onClick={() => handleReserveBook(book.id)}
            className="button button-primary w-full"
          >
            Reserve
          </button>
        )}
        {userRole === 'admin' && (
          <>
            <button
              onClick={() => openModal('editBook', book)}
              className="button button-secondary w-full"
            >
              <Edit className="w-4 h-4" /> Edit
            </button>
            <button
              onClick={() => handleDeleteBook(book.id)}
              className="button button-danger"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default BookCard;
