import React, { useEffect, useState } from 'react'
import { assets } from '../../assets/assets'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const ManageCars = () => {
  const { isOwner, axios, currency, setCars: setGlobalCars, fetchCars } = useAppContext()

  const [cars, setCars] = useState([])
  const [pendingImages, setPendingImages] = useState({})
  const [pendingEdits, setPendingEdits] = useState({})
  const [uploadingCarId, setUploadingCarId] = useState('')
  const [savingDetailsCarId, setSavingDetailsCarId] = useState('')

  const fetchOwnerCars = async () => {
    try {
      const { data } = await axios.get('/api/owner/cars')
      if (data.success) {
        setCars(data.cars)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const syncUpdatedCar = (updatedCar) => {
    setCars((prevCars) => prevCars.map((car) => (car._id === updatedCar._id ? updatedCar : car)))
    setGlobalCars((prevCars) => prevCars.map((car) => (car._id === updatedCar._id ? updatedCar : car)))
  }

  const toggleAvailability = async (carId) => {
    try {
      const { data } = await axios.post('/api/owner/toggle-car', { carId })
      if (data.success) {
        toast.success(data.message)
        fetchOwnerCars()
        fetchCars()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const deleteCar = async (carId) => {
    try {
      const confirmDelete = window.confirm('Are you sure you want to delete this car?')

      if (!confirmDelete) return null

      const { data } = await axios.post('/api/owner/delete-car', { carId })
      if (data.success) {
        toast.success(data.message)
        fetchOwnerCars()
        fetchCars()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const handleImageSelection = (carId, file) => {
    if (!file) return

    setPendingImages((prev) => ({
      ...prev,
      [carId]: file,
    }))
  }

  const handleEditChange = (carId, field, value) => {
    setPendingEdits((prev) => ({
      ...prev,
      [carId]: {
        category: prev[carId]?.category ?? cars.find((car) => car._id === carId)?.category ?? '',
        pricePerDay: prev[carId]?.pricePerDay ?? cars.find((car) => car._id === carId)?.pricePerDay ?? '',
        [field]: value,
      },
    }))
  }

  const updateCarImage = async (carId) => {
    const file = pendingImages[carId]

    if (!file) {
      toast.error('Please select an image first')
      return
    }

    try {
      setUploadingCarId(carId)
      const formData = new FormData()
      formData.append('carId', carId)
      formData.append('image', file)

      const { data } = await axios.post('/api/owner/update-car-image', formData)

      if (data.success) {
        syncUpdatedCar(data.car)
        fetchCars()
        setPendingImages((prev) => {
          const updated = { ...prev }
          delete updated[carId]
          return updated
        })
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUploadingCarId('')
    }
  }

  const updateCarDetails = async (carId) => {
    const edit = pendingEdits[carId]

    if (!edit) {
      toast.error('No changes to save')
      return
    }

    try {
      setSavingDetailsCarId(carId)
      const { data } = await axios.post('/api/owner/update-car-details', {
        carId,
        category: edit.category,
        pricePerDay: edit.pricePerDay,
      })

      if (data.success) {
        syncUpdatedCar(data.car)
        fetchCars()
        setPendingEdits((prev) => {
          const updated = { ...prev }
          delete updated[carId]
          return updated
        })
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSavingDetailsCarId('')
    }
  }

  useEffect(() => {
    isOwner && fetchOwnerCars()
  }, [isOwner])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      <Title title='Manage Cars' subTitle='View all listed cars, update their details, or remove them from the booking platform.' />

      <div className='max-w-5xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>
        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className='p-3 font-medium'>Car</th>
              <th className='p-3 font-medium max-md:hidden'>Category</th>
              <th className='p-3 font-medium'>Price</th>
              <th className='p-3 font-medium max-md:hidden'>Status</th>
              <th className='p-3 font-medium'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car, index) => {
              const selectedImage = pendingImages[car._id]
              const previewImage = selectedImage ? URL.createObjectURL(selectedImage) : car.image
              const editValues = pendingEdits[car._id] || {
                category: car.category,
                pricePerDay: car.pricePerDay,
              }

              return (
                <tr key={index} className='border-t border-borderColor align-top'>
                  <td className='p-3'>
                    <div className='flex items-start gap-3'>
                      <div className='relative'>
                        <img src={previewImage} alt='' className='h-16 w-16 aspect-square rounded-xl object-cover border border-borderColor' />
                        <label
                          htmlFor={`car-image-${car._id}`}
                          className='absolute inset-0 rounded-xl bg-black/0 hover:bg-black/25 transition-all flex items-center justify-center cursor-pointer'
                        >
                          <img src={assets.edit_icon} alt='' className='opacity-0 hover:opacity-100' />
                        </label>
                        <input
                          id={`car-image-${car._id}`}
                          type='file'
                          accept='image/*'
                          hidden
                          onChange={(e) => handleImageSelection(car._id, e.target.files?.[0])}
                        />
                      </div>

                      <div className='min-w-0'>
                        <p className='font-medium'>
                          {car.brand} {car.model}
                        </p>
                        <p className='text-xs text-gray-500'>
                          {car.seating_capacity} • {car.transmission}
                        </p>
                        <div className='mt-2 flex flex-wrap gap-2'>
                          <label
                            htmlFor={`car-image-${car._id}`}
                            className='rounded-lg border border-borderColor px-3 py-1.5 text-xs text-gray-700 cursor-pointer hover:bg-light'
                          >
                            Change image
                          </label>
                          {selectedImage ? (
                            <button
                              type='button'
                              onClick={() => updateCarImage(car._id)}
                              disabled={uploadingCarId === car._id}
                              className='rounded-lg bg-primary px-3 py-1.5 text-xs text-white cursor-pointer disabled:opacity-60'
                            >
                              {uploadingCarId === car._id ? 'Saving...' : 'Save image'}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className='p-3 max-md:hidden'>
                    <div className='flex flex-col gap-2 min-w-32'>
                      <select
                        value={editValues.category}
                        onChange={(e) => handleEditChange(car._id, 'category', e.target.value)}
                        className='px-3 py-2 border border-borderColor rounded-md outline-none bg-white'
                      >
                        <option value='Sedan'>Sedan</option>
                        <option value='SUV'>SUV</option>
                        <option value='Van'>Van</option>
                      </select>
                    </div>
                  </td>

                  <td className='p-3'>
                    <div className='flex flex-col gap-2 min-w-28'>
                      <div className='flex items-center border border-borderColor rounded-md overflow-hidden bg-white'>
                        <span className='px-3 text-gray-500'>{currency}</span>
                        <input
                          type='number'
                          min='0'
                          value={editValues.pricePerDay}
                          onChange={(e) => handleEditChange(car._id, 'pricePerDay', e.target.value)}
                          className='w-full px-2 py-2 outline-none'
                        />
                      </div>
                      <p className='text-xs text-gray-400'>
                        {currency}
                        {Number(editValues.pricePerDay || 0)}/day
                      </p>
                    </div>
                  </td>

                  <td className='p-3 max-md:hidden'>
                    <span className={`px-3 py-1 rounded-full text-xs ${car.isAvaliable ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                      {car.isAvaliable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>

                  <td className='p-3'>
                    <div className='flex flex-col gap-3'>
                      <div className='flex items-center gap-3'>
                        <img onClick={() => toggleAvailability(car._id)} src={car.isAvaliable ? assets.eye_close_icon : assets.eye_icon} alt='' className='cursor-pointer' />
                        <img onClick={() => deleteCar(car._id)} src={assets.delete_icon} alt='' className='cursor-pointer' />
                      </div>
                      <button
                        type='button'
                        onClick={() => updateCarDetails(car._id)}
                        disabled={savingDetailsCarId === car._id}
                        className='rounded-lg bg-primary px-3 py-2 text-xs text-white cursor-pointer disabled:opacity-60'
                      >
                        {savingDetailsCarId === car._id ? 'Saving...' : 'Save details'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ManageCars
