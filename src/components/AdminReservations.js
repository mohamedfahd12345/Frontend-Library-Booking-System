import React, { useState, useEffect } from 'react';

const AdminReservations = ({ token, setError, setSuccess }) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setLoading(true);
        setError('');
        setSuccess('');

        const response = await fetch('http://localhost:5000/api/admin/reservations', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to fetch reservations.');
        }

        const data = await response.json();
        setReservations(data.reservations);
        setSuccess('Reservations fetched successfully!');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchReservations();
    }
  }, [token, setError, setSuccess]);

  if (loading) {
    return <div className="text-center py-4">Loading reservations...</div>;
  }

  return (
    <div className="admin-reservations-container p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Admin Reservations</h2>
      {reservations.length === 0 ? (
        <p className="text-gray-600">No reservations found.</p>
      ) : (
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full leading-normal">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  #
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  Book ID
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  Book Title
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  User ID
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  User Email
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  STATUS
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  Reserved At
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  Expires At
                </th>
                <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">
                  Reservation ID
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reservations.map((reservation, index) => (
                <tr key={reservation.reservation_id}>
                  <td className="px-4 py-2 text-sm font-medium text-gray-900">
                    {index + 1}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {reservation.book_id}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {reservation.book_title}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {reservation.user_id}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {reservation.user_email}
                  </td>
                  <td className="px-4 py-2 text-sm font-medium ${
                    reservation.reservation_status === 'active' ? 'text-blue-700' :
                    reservation.reservation_status === 'fulfilled' ? 'text-green-700' :
                    'text-red-700'
                  }">
                    {reservation.reservation_status}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {new Date(reservation.reserved_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {new Date(reservation.expires_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {reservation.reservation_id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminReservations;
