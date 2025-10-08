import React from 'react';
import { Book, LogOut, Bell } from 'lucide-react';

const Navbar = ({ user, view, setView, handleLogout, notifications, setShowNotifications, showNotifications }) => {
  const unreadNotifications = notifications.filter(n => !n.is_read).length;

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo-container">
          <Book className="logo-icon" />
          <span className="brand-text">Library System</span>
        </div>

        <nav className="nav-container">
          <div className="nav-links">
            <button
              onClick={() => setView('books')}
              className={`nav-link ${view === 'books' ? 'active' : ''}`}
            >
              <Book className="w-5 h-5 mr-2" />
              Books
            </button>
            <button
              onClick={() => setView('reservations')}
              className={`nav-link ${view === 'reservations' ? 'active' : ''}`}
            >
              Reservations
            </button>
            <button
              onClick={() => setView('borrowings')}
              className={`nav-link ${view === 'borrowings' ? 'active' : ''}`}
            >
              Borrowings
            </button>
            {user?.role === 'admin' && (
              <button
                onClick={() => setView('admin-reservations')}
                className={`nav-link ${view === 'admin-reservations' ? 'active' : ''}`}
              >
                Admin Reservations
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                onClick={() => setView('reports')}
                className={`nav-link ${view === 'reports' ? 'active' : ''}`}
              >
                Reports
              </button>
            )}
          </div>

          <div className="user-actions">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-white hover:bg-primary-dark rounded-full"
            >
              <Bell className="w-6 h-6" />
              {unreadNotifications > 0 && (
                <span className="absolute top-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white bg-red-500" />
              )}
            </button>
            <span className="user-greeting">
              Hi, {user?.name} ({user?.role})
            </span>
            <button onClick={handleLogout} className="button button-secondary-outline">
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
