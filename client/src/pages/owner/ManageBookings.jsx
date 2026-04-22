import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const ManageBookings = () => {
  const { currency, axios } = useAppContext()

  const [bookings, setBookings] = useState([])
  const [updatingBookingId, setUpdatingBookingId] = useState('')

  const fetchOwnerBookings = async () => {
    try {
      const { data } = await axios.get('/api/bookings/owner')
      data.success ? setBookings(data.bookings) : toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const changeBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingBookingId(bookingId)
      const { data } = await axios.post('/api/bookings/change-status', { bookingId, status })
      if (data.success) {
        setBookings((prev) =>
          prev.map((booking) =>
            booking._id === bookingId ? { ...booking, status } : booking
          )
        )
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUpdatingBookingId('')
    }
  }

  useEffect(() => {
    fetchOwnerBookings()
  }, [])

  const getStatusClasses = (status) => {
    if (status === 'confirmed') return 'bg-green-100 text-green-600'
    if (status === 'cancelled') return 'bg-red-100 text-red-500'
    return 'bg-yellow-100 text-yellow-600'
  }

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      <Title title='Manage Bookings' subTitle='Track all customer bookings, approve or cancel requests, and manage booking statuses.' />

      <div className='max-w-4xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>
        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className='p-3 font-medium'>Car</th>
              <th className='p-3 font-medium max-md:hidden'>Date Range</th>
              <th className='p-3 font-medium'>Total</th>
              <th className='p-3 font-medium max-md:hidden'>Payment</th>
              <th className='p-3 font-medium'>Confirmation</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => (
              <tr key={index} className='border-t border-borderColor text-gray-500'>
                <td className='p-3 flex items-center gap-3'>
                  <img src={booking.car.image} alt='' className='h-12 w-12 aspect-square rounded-md object-cover' />
                  <div>
                    <p className='font-medium max-md:hidden'>
                      {booking.car.brand} {booking.car.model}
                    </p>
                    <p className='text-xs text-gray-400 md:hidden'>{booking.status}</p>
                    <p className='text-xs text-gray-400 max-md:hidden'>{booking.pickupLocation || booking.car.location}</p>
                  </div>
                </td>

                <td className='p-3 max-md:hidden'>
                  {booking.pickupDate.split('T')[0]} to {booking.returnDate.split('T')[0]}
                </td>

                <td className='p-3'>
                  {currency}
                  {booking.price}
                </td>

                <td className='p-3 max-md:hidden'>
                  <span className='bg-gray-100 px-3 py-1 rounded-full text-xs capitalize'>
                    {booking.paymentMethod || 'cash'}
                  </span>
                </td>

                <td className='p-3'>
                  <div className='flex flex-col gap-2'>
                    <select
                      onChange={(e) => changeBookingStatus(booking._id, e.target.value)}
                      value={booking.status}
                      disabled={updatingBookingId === booking._id}
                      className='px-2 py-1.5 text-gray-500 border border-borderColor rounded-md outline-none disabled:opacity-60'
                    >
                      <option value='pending'>Pending</option>
                      <option value='cancelled'>Cancelled</option>
                      <option value='confirmed'>Confirmed</option>
                    </select>
                    <span className={`w-max px-3 py-1 rounded-full text-xs font-semibold ${getStatusClasses(booking.status)}`}>
                      {updatingBookingId === booking._id ? 'Updating...' : booking.status}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ManageBookings
