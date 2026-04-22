import React, { useState } from 'react'
import { assets, cityList } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import { motion } from 'motion/react'
import LocationMapPicker from './LocationMapPicker'

const Hero = ({ content }) => {
  const [pickupLocation, setPickupLocation] = useState('')

  const { pickupDate, setPickupDate, returnDate, setReturnDate, navigate } = useAppContext()

  const handleSearch = (e) => {
    e.preventDefault()
    navigate('/cars?pickupLocation=' + pickupLocation + '&pickupDate=' + pickupDate + '&returnDate=' + returnDate)
  }

  const galleryImages = content?.galleryImages?.length
    ? content.galleryImages
    : [content?.coverImage || assets.main_car]

  const scrollingGallery = [...galleryImages, ...galleryImages]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className='min-h-screen flex flex-col items-center justify-center gap-10 bg-light px-6 py-16 text-center'
    >
      <div className='max-w-4xl'>
        <motion.p
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className='inline-flex rounded-full border border-primary/15 bg-primary/8 px-4 py-2 text-sm font-medium text-primary'
        >
          Live fleet updates
        </motion.p>

        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className='mt-5 text-4xl md:text-6xl font-semibold leading-tight'
        >
          {content?.title || 'Luxury cars on rent'}
        </motion.h1>

        <motion.p
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className='mt-4 text-base md:text-lg text-gray-600'
        >
          {content?.subTitle || 'Pick your location, select dates, and book a premium car in minutes.'}
        </motion.p>
      </div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className='flex flex-wrap items-center justify-center gap-4'
      >
        {(content?.stats || []).map((item) => (
          <div key={item.label} className='min-w-32 rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-black/5'>
            <p className='text-2xl font-semibold text-gray-900'>{item.value}</p>
            <p className='text-sm text-gray-500'>{item.label}</p>
          </div>
        ))}
      </motion.div>

      <motion.form
        initial={{ scale: 0.95, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        onSubmit={handleSearch}
        className='flex flex-col gap-5 p-6 rounded-[2rem] w-full max-w-6xl bg-white shadow-[0px_18px_40px_rgba(15,23,42,0.12)]'
      >
        <div className='flex flex-col lg:flex-row items-start lg:items-end justify-between gap-6'>
          <div className='flex flex-col md:flex-row items-start md:items-center gap-6 lg:gap-10 w-full'>
            <div className='flex flex-col items-start gap-2 min-w-0'>
              <label htmlFor='pickup-location'>Pickup Location</label>
              <input
                id='pickup-location'
                required
                list='pickup-location-options'
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder='Enter city or use map below'
                className='w-full min-w-[240px] rounded-xl border border-borderColor px-4 py-2.5 outline-none'
              />
              <datalist id='pickup-location-options'>
                {cityList.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
              <p className='px-1 text-sm text-gray-500'>{pickupLocation || 'Choose a location from search or map'}</p>
            </div>
            <div className='flex flex-col items-start gap-2'>
            <label htmlFor='pickup-date'>Pick-up Date</label>
            <input
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              type='date'
              id='pickup-date'
              min={new Date().toISOString().split('T')[0]}
              className='text-sm text-gray-500'
              required
            />
            </div>
            <div className='flex flex-col items-start gap-2'>
            <label htmlFor='return-date'>Return Date</label>
            <input
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              type='date'
              id='return-date'
              className='text-sm text-gray-500'
              required
            />
            </div>
          </div>
        </div>
        <div className='flex flex-col xl:flex-row gap-5'>
          <div className='flex-1'>
            <LocationMapPicker
              selectedLocation={pickupLocation}
              setSelectedLocation={setPickupLocation}
            />
          </div>
          <div className='flex xl:w-auto items-start'>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className='flex items-center justify-center gap-1 px-9 py-3 h-12 bg-primary hover:bg-primary-dull text-white rounded-full cursor-pointer'
            >
              <img src={assets.search_icon} alt='search' className='brightness-300' />
              Search
            </motion.button>
          </div>
        </div>
      </motion.form>

      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className='group relative w-[calc(100vw-1.5rem)] max-w-none'
      >
        <div className='pointer-events-none absolute -top-12 left-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl' />
        <div className='pointer-events-none absolute -right-6 top-1/3 h-36 w-36 rounded-full bg-sky-200/50 blur-3xl' />
        <div className='absolute inset-x-10 bottom-3 h-10 rounded-full bg-primary/20 blur-2xl transition-all duration-500 group-hover:bg-primary/35 group-hover:blur-3xl' />
        <motion.div
          whileHover={{ y: -6, scale: 1.01 }}
          className='hero-gallery-shell relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/70 p-3 shadow-[0_28px_70px_rgba(15,23,42,0.12)] backdrop-blur-sm transition-all duration-500 group-hover:shadow-[0_34px_90px_rgba(15,23,42,0.18)]'
        >
          <div className='hero-gallery-edge hero-gallery-edge-left' />
          <div className='hero-gallery-edge hero-gallery-edge-right' />
          <div className='hero-gallery-track'>
            {scrollingGallery.map((image, index) => (
              <div key={`${image}-${index}`} className='hero-gallery-card'>
                <div className='hero-gallery-card-glow' />
                <img
                  src={image}
                  alt={`Homepage gallery ${index + 1}`}
                  className='hero-gallery-image w-full rounded-[1.4rem] object-cover transition-all duration-700 group-hover:scale-[1.02] group-hover:drop-shadow-[0_32px_36px_rgba(15,23,42,0.28)]'
                />
                <div className='hero-gallery-overlay' />
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default Hero
