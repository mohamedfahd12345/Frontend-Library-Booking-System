import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Search, Book, Bell, LogOut, Plus, Edit, Trash2, Clock, AlertCircle, CheckCircle, X, Menu, BookOpen, TrendingUp } from 'lucide-react';
import Navbar from './components/Navbar';
import BookCard from './components/BookCard';
import Login from './components/Login';
import Register from './components/Register';
import AdminReservations from './components/AdminReservations';
import AdminReports from './components/AdminReports';
import './styles/global.css';

const API_BASE = 'http://localhost:5000/api';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [view, setView] = useState('books');
  const [books, setBooks] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [formData, setFormData] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchBooks();
      fetchNotifications();
      if (view === 'reservations') fetchReservations();
      if (view === 'borrowings') fetchBorrowings();
    }
  }, [token, view]);

  const apiCall = async (endpoint, method = 'GET', body = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = { method, headers };
    if (body) config.body = JSON.stringify(body);

    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();
    
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  };

  const fetchProfile = async () => {
    try {
      const data = await apiCall('/auth/profile');
      setUser(data.user);
    } catch (err) {
      console.error(err);
      handleLogout();
    }
  };

  const fetchBooks = async () => {
    try {
      let endpoint = '/books';
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (categoryFilter) params.append('category', categoryFilter);
      if (params.toString()) endpoint += `?${params.toString()}`;
      
      const data = await apiCall(endpoint);
      setBooks(data.books);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchReservations = async () => {
    try {
      const data = await apiCall('/reservations');
      setReservations(data.reservations);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchBorrowings = async () => {
    try {
      const data = await apiCall('/borrowings');
      setBorrowings(data.borrowings);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await apiCall('/notifications');
      setNotifications(data.notifications);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (email, password) => {
    try {
      const data = await apiCall('/auth/login', 'POST', { email, password });
      setToken(data.access_token);
      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      setSuccess('Login successful!');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleRegister = async (username, email, password) => {
    try {
      await apiCall('/auth/register', 'POST', { name: username, email, password });
      setSuccess('Registration successful! Please login.');
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    setView('books');
  };

  const handleReserveBook = async (bookId) => {
    try {
      await apiCall('/reservations', 'POST', { book_id: bookId });
      setSuccess('Book reserved successfully!');
      fetchBooks();
      fetchReservations();
      fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelReservation = async (reservationId) => {
    try {
      await apiCall(`/reservations/${reservationId}`, 'DELETE');
      setSuccess('Reservation cancelled!');
      fetchReservations();
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateBook = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/books', 'POST', formData);
      setSuccess('Book created successfully!');
      setShowModal(false);
      setFormData({});
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateBook = async (e) => {
    e.preventDefault();
    try {
      await apiCall(`/books/${selectedBook.id}`, 'PUT', formData);
      setSuccess('Book updated successfully!');
      setShowModal(false);
      setFormData({});
      setSelectedBook(null);
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await apiCall(`/books/${bookId}`, 'DELETE');
      setSuccess('Book deleted successfully!');
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateBorrowing = async (e) => {
    e.preventDefault();
    try {
      await apiCall('/borrowings', 'POST', formData);
      setSuccess('Book borrowed successfully!');
      setShowModal(false);
      setFormData({});
      fetchBorrowings();
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReturnBook = async (borrowingId) => {
    try {
      await apiCall(`/borrowings/${borrowingId}/return`, 'POST');
      setSuccess('Book returned successfully!');
      fetchBorrowings();
      fetchBooks();
    } catch (err) {
      setError(err.message);
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await apiCall(`/notifications/${notificationId}/read`, 'POST');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const openModal = (type, book = null) => {
    setModalType(type);
    setSelectedBook(book);
    setFormData(book || {});
    setShowModal(true);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {token && (
          <Navbar 
            user={user}
            view={view}
            setView={setView}
            handleLogout={handleLogout}
            notifications={notifications}
            setShowNotifications={setShowNotifications}
            showNotifications={showNotifications}
          />
        )}

        {/* Notifications Dropdown */}
        {token && showNotifications && (
          <div className="fixed top-16 right-4 w-96 max-h-96 bg-white rounded-lg shadow-xl overflow-auto z-50 notification-list">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Notifications</h3>
            </div>
            {notifications.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">No notifications</p>
            ) : (
              <div className="divide-y">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`notification-item ${!notif.is_read ? 'unread' : ''}`}
                  >
                    <Bell className="notification-icon w-5 h-5" />
                    <div className="notification-item-content">
                      <p className="notification-item-message">{notif.message}</p>
                      <p className="notification-item-date">
                        {new Date(notif.created_at).toLocaleString()}
                      </p>
                      {!notif.is_read && (
                        <button
                          onClick={() => markNotificationRead(notif.id)}
                          className="mark-read-button"
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <Routes>
          <Route path="/login" element={!token ? <Login handleLogin={handleLogin} setError={setError} setSuccess={setSuccess} error={error} success={success} /> : <Navigate to="/" />} />
          <Route path="/register" element={!token ? <Register handleRegister={handleRegister} setError={setError} setSuccess={setSuccess} error={error} success={success} /> : <Navigate to="/" />} />
          <Route
            path="/"
            element={
              token ? (
                <div className="container py-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    <main className="flex-1">
                      {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center justify-between">
                          <span>{error}</span>
                          <button onClick={() => setError('')}><X className="w-5 h-5" /></button>
                        </div>
                      )}
                      {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 flex items-center justify-between">
                          <span>{success}</span>
                          <button onClick={() => setSuccess('')}><X className="w-5 h-5" /></button>
                        </div>
                      )}

                      {/* Books View */}
                      {view === 'books' && (
                        <div>
                          <div className="book-catalog-header">
                            <h2 className="book-catalog-title">Book Catalog</h2>
                            {user?.role === 'admin' && (
                              <button
                                onClick={() => openModal('createBook')}
                                className="button button-primary"
                              >
                                <Plus className="w-5 h-5" />
                                Add Book
                              </button>
                            )}
                          </div>

                          <div className="search-and-filter">
                            <div className="search-input-wrapper">
                              <Search className="search-icon" />
                              <input
                                type="text"
                                placeholder="Search books..."
                                className="form-input search-input"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyUp={fetchBooks}
                              />
                            </div>
                            <select
                              className="form-select"
                              value={categoryFilter}
                              onChange={(e) => { setCategoryFilter(e.target.value); setTimeout(fetchBooks, 100); }}
                            >
                              <option value="">All Categories</option>
                              <option value="Fiction">Fiction</option>
                              <option value="Science Fiction">Science Fiction</option>
                              <option value="Romance">Romance</option>
                              <option value="Technology">Technology</option>
                              <option value="Biography">Biography</option>
                              <option value="History">History</option>
                            </select>
                            <button onClick={fetchBooks} className="button button-primary">
                              Search
                            </button>
                          </div>

                          <div className="grid">
                            {books.map((book) => (
                              <BookCard
                                key={book.id}
                                book={book}
                                userRole={user?.role}
                                handleReserveBook={handleReserveBook}
                                openModal={openModal}
                                handleDeleteBook={handleDeleteBook}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Reservations View */}
                      {view === 'reservations' && (
                        <div className="card p-0">
                          <div className="p-6 border-b">
                            <h2 className="card-title">My Reservations</h2>
                          </div>
                          <div className="divide-y divide-border-color">
                            {reservations.length === 0 ? (
                              <p className="p-8 text-center text-secondary">No active reservations</p>
                            ) : (
                              reservations.map((res) => (
                                <div key={res.id} className="p-6 hover:bg-gray-50 flex justify-between items-start">
                                  <div>
                                    <h3 className="font-semibold text-primary mb-1">{res.book_title}</h3>
                                    <p className="text-sm text-secondary">Reserved: {new Date(res.reserved_at).toLocaleDateString()}</p>
                                    <p className="text-sm text-secondary">Expires: {new Date(res.expires_at).toLocaleDateString()}</p>
                                    <span className={`badge ${res.status === 'active' ? 'badge-warning' : 'badge-info'} mt-2`}>
                                      {res.status}
                                    </span>
                                  </div>
                                  {res.status === 'active' && (
                                    <button
                                      onClick={() => handleCancelReservation(res.id)}
                                      className="button button-danger button-sm"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Borrowings View */}
                      {view === 'borrowings' && (
                        <div className="card p-0">
                          <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="card-title">
                              {user?.role === 'admin' ? 'All Borrowings' : 'My Borrowings'}
                            </h2>
                            {user?.role === 'admin' && (
                              <button
                                onClick={() => openModal('createBorrowing')}
                                className="button button-primary"
                              >
                                <Plus className="w-5 h-5" /> New Borrowing
                              </button>
                            )}
                          </div>
                          <div className="divide-y divide-border-color">
                            {borrowings.length === 0 ? (
                              <p className="p-8 text-center text-secondary">No borrowing records</p>
                            ) : (
                              borrowings.map((borrow) => (
                                <div key={borrow.id} className="p-6 hover:bg-gray-50 flex justify-between items-start">
                                  <div>
                                    <h3 className="font-semibold text-primary mb-1">{borrow.book_title}</h3>
                                    <p className="text-sm text-secondary">Borrowed: {new Date(borrow.borrowed_at).toLocaleDateString()}</p>
                                    <p className="text-sm text-secondary">Due: {new Date(borrow.due_date).toLocaleDateString()}</p>
                                    {borrow.returned_at && (
                                      <p className="text-sm text-secondary">Returned: {new Date(borrow.returned_at).toLocaleDateString()}</p>
                                    )}
                                    {borrow.is_overdue && !borrow.returned_at && (
                                      <span className="badge badge-danger mt-2">
                                        <AlertCircle className="w-3 h-3 mr-1" /> Overdue ({borrow.days_overdue} days)
                                      </span>
                                    )}
                                    {borrow.returned_at && (
                                      <span className="badge badge-success mt-2">
                                        <CheckCircle className="w-3 h-3 mr-1" /> Returned
                                      </span>
                                    )}
                                  </div>
                                  {user?.role === 'admin' && !borrow.returned_at && (
                                    <button
                                      onClick={() => handleReturnBook(borrow.id)}
                                      className="button button-success button-sm"
                                    >
                                      Return Book
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}

                      {/* Reports View (Admin Only) */}
                      {view === 'reports' && user?.role === 'admin' && (
                        <AdminReports token={token} apiCall={apiCall} setError={setError} />
                      )}

                      {/* Admin Reservations View (Admin Only) */}
                      {view === 'admin-reservations' && user?.role === 'admin' && (
                        <AdminReservations token={token} setError={setError} setSuccess={setSuccess} />
                      )}
                    </main>
                  </div>
                </div>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>

        {/* Modal */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal-container">
              <div className="modal-header">
                <h2 className="card-title">
                  {modalType === 'createBook' && 'Add New Book'}
                  {modalType === 'editBook' && 'Edit Book'}
                  {modalType === 'createBorrowing' && 'Create Borrowing'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setFormData({});
                    setSelectedBook(null);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="modal-body">
                {(modalType === 'createBook' || modalType === 'editBook') && (
                  <form onSubmit={modalType === 'createBook' ? handleCreateBook : handleUpdateBook} className="space-y-4">
                    <div className="form-group">
                      <label className="form-label">Title *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.title || ''}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Author *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.author || ''}
                        onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select
                        className="form-select"
                        value={formData.category || 'General'}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        <option value="General">General</option>
                        <option value="Fiction">Fiction</option>
                        <option value="Science Fiction">Science Fiction</option>
                        <option value="Romance">Romance</option>
                        <option value="Mystery">Mystery</option>
                        <option value="Biography">Biography</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">ISBN</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.isbn || ''}
                        onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="form-group">
                        <label className="form-label">Total Copies</label>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          value={formData.total_copies || 1}
                          onChange={(e) => setFormData({ ...formData, total_copies: parseInt(e.target.value) })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Available</label>
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          value={formData.available_copies || 1}
                          onChange={(e) => setFormData({ ...formData, available_copies: parseInt(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea
                        className="form-textarea"
                        rows="3"
                        value={formData.description || ''}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      />
                    </div>
                    <button
                      type="submit"
                      className="button button-primary w-full"
                    >
                      {modalType === 'createBook' ? 'Create Book' : 'Update Book'}
                    </button>
                  </form>
                )}

                {modalType === 'createBorrowing' && (
                  <form onSubmit={handleCreateBorrowing} className="space-y-4">
                    <div className="form-group">
                      <label className="form-label">User ID *</label>
                      <input
                        type="number"
                        className="form-input"
                        value={formData.user_id || ''}
                        onChange={(e) => setFormData({ ...formData, user_id: parseInt(e.target.value) })}
                        required
                        placeholder="Enter user ID"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Book ID *</label>
                      <input
                        type="number"
                        className="form-input"
                        value={formData.book_id || ''}
                        onChange={(e) => setFormData({ ...formData, book_id: parseInt(e.target.value) })}
                        required
                        placeholder="Enter book ID"
                      />
                    </div>
                    <p className="text-sm text-secondary mb-4">
                      The system will automatically set the due date to 14 days from now and check for active reservations.
                    </p>
                    <button
                      type="submit"
                      className="button button-primary w-full"
                    >
                      Create Borrowing
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
};

export default App;