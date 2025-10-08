import React, { useState, useEffect } from 'react';
import { TrendingUp, AlertCircle, Clock } from 'lucide-react';

const AdminReports = ({ token, apiCall, setError }) => {
  const [popularBooks, setPopularBooks] = useState([]);
  const [overdueBooks, setOverdueBooks] = useState([]);
  const [dueDateCheckResult, setDueDateCheckResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [overdueLoading, setOverdueLoading] = useState(false);

  useEffect(() => {
    fetchPopularBooks();
    fetchOverdueBooks();
  }, []);

  const fetchPopularBooks = async () => {
    try {
      const data = await apiCall('/admin/reports/popular-books');
      setPopularBooks(data.popular_books);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchOverdueBooks = async () => {
    try {
      const data = await apiCall('/admin/reports/overdue-books');
      setOverdueBooks(data.overdue_books);
    } catch (err) {
      setError(err.message);
    }
  };

  const checkDueDates = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/admin/check-due-dates', 'POST');
      setDueDateCheckResult(data);
      setError('');
    } catch (err) {
      setError(err.message);
      setDueDateCheckResult(null);
    } finally {
      setLoading(false);
    }
  };

  const checkOverdueBooks = async () => {
    setOverdueLoading(true);
    try {
      const data = await apiCall('/admin/reports/overdue-books');
      setOverdueBooks(data.overdue_books);
      setError('');
    } catch (err) {
      setError(err.message);
      setOverdueBooks([]);
    } finally {
      setOverdueLoading(false);
    }
  };
  return (
    <div className="space-y-6">
      <div className="card p-0">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="card-title">Due Date Notifications</h2>
          <button
            onClick={checkDueDates}
            className="button button-primary"
            disabled={loading}
          >
            <Clock className="w-5 h-5 mr-2" />
            {loading ? 'Checking...' : 'Check Due Dates Now'}
          </button>
        </div>
        {dueDateCheckResult && (
          <div className="p-6 bg-blue-50 border-t border-blue-200 text-blue-700">
            <p>{dueDateCheckResult.message}</p>
            <p>Upcoming due count: {dueDateCheckResult.upcoming_due_count}</p>
          </div>
        )}
        {/* Existing reports content will go here */}
      </div>

      <div className="card p-0">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="card-title">Overdue Books Report</h2>
          <button
            onClick={checkOverdueBooks}
            className="button button-danger"
            disabled={overdueLoading}
          >
            <AlertCircle className="w-5 h-5 mr-2" />
            {overdueLoading ? 'Checking...' : 'Check Overdue Books'}
          </button>
        </div>
        <div className="divide-y divide-border-color">
          {overdueBooks.length === 0 ? (
            <p className="p-8 text-center text-secondary">No overdue books currently.</p>
          ) : (
            overdueBooks.map((item) => (
              <div key={item.borrowing.id} className="p-6 hover:bg-red-50 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-primary mb-1">{item.borrowing.book_title}</h3>
                  <p className="text-sm text-secondary">
                    Borrower: {item.user.name} ({item.user.email})
                  </p>
                  <p className="text-sm text-secondary">
                    Due Date: {new Date(item.borrowing.due_date).toLocaleDateString()}
                  </p>
                  <span className="badge badge-danger mt-2">
                    <AlertCircle className="w-3 h-3 mr-1" /> {item.days_overdue} days overdue
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card p-0">
        <div className="p-6 border-b">
          <h2 className="card-title">Popular Books</h2>
        </div>
        <div className="divide-y divide-border-color">
          {popularBooks.length === 0 ? (
            <p className="p-8 text-center text-secondary">No data available</p>
          ) : (
            popularBooks.map((book, index) => (
              <div key={book.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full font-bold">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-primary mb-1">{book.title}</h3>
                    <p className="text-sm text-secondary">{book.author}</p>
                  </div>
                </div>
                <span className="badge bg-blue-100 text-blue-700">
                  {book.borrow_count} borrows
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* The existing overdue books section can be removed or repurposed if needed */}
      {/*
      <div className="card p-0">
        <div className="p-6 border-b">
          <h2 className="card-title">Overdue Books</h2>
        </div>
        <div className="divide-y divide-border-color">
          {overdueBooks.length === 0 ? (
            <p className="p-8 text-center text-secondary">No overdue books</p>
          ) : (
            overdueBooks.map((item) => (
              <div key={item.borrowing.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-primary mb-1">{item.borrowing.book_title}</h3>
                    <p className="text-sm text-secondary">
                      Borrower: {item.user.name} ({item.user.email})
                    </p>
                    <p className="text-sm text-secondary">
                      Due Date: {new Date(item.borrowing.due_date).toLocaleDateString()}
                    </p>
                    <span className="badge badge-danger mt-2">
                      <AlertCircle className="w-3 h-3 mr-1" /> {item.days_overdue} days overdue
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      */}
    </div>
  );
};

export default AdminReports;
