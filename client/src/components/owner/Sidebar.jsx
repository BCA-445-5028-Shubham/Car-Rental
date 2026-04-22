import React, { useState } from 'react'
import { assets, ownerMenuLinks } from '../../assets/assets'
import { NavLink, useLocation } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Sidebar = () => {
  const { user, axios, fetchUser, homeSettings, fetchHomeSettings } = useAppContext()
  const location = useLocation()
  const [image, setImage] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [galleryImages, setGalleryImages] = useState([])
  const [isSavingCover, setIsSavingCover] = useState(false)
  const [isSavingGallery, setIsSavingGallery] = useState(false)

  const updateImage = async () => {
    try {
      const formData = new FormData()
      formData.append('image', image)

      const { data } = await axios.post('/api/owner/update-image', formData)

      if (data.success) {
        fetchUser()
        toast.success(data.message)
        setImage('')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const updateHomeCover = async () => {
    try {
      setIsSavingCover(true)
      const formData = new FormData()
      formData.append('image', coverImage)

      const { data } = await axios.post('/api/owner/update-home-cover', formData)

      if (data.success) {
        await fetchHomeSettings()
        toast.success(data.message)
        setCoverImage('')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSavingCover(false)
    }
  }

  const updateHomeGallery = async () => {
    try {
      setIsSavingGallery(true)
      const formData = new FormData()

      galleryImages.forEach((file) => {
        formData.append('images', file)
      })

      const { data } = await axios.post('/api/owner/update-home-gallery', formData)

      if (data.success) {
        await fetchHomeSettings()
        toast.success(data.message)
        setGalleryImages([])
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsSavingGallery(false)
    }
  }

  return (
    <div className='relative min-h-screen md:flex flex-col items-center pt-8 max-w-13 md:max-w-72 w-full border-r border-borderColor text-sm'>
      <div className='group relative'>
        <label htmlFor='image'>
          <img
            src={image ? URL.createObjectURL(image) : user?.image || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300'}
            alt=''
            className='h-9 md:h-14 w-9 md:w-14 rounded-full mx-auto'
          />
          <input type='file' id='image' accept='image/*' hidden onChange={(e) => setImage(e.target.files[0])} />

          <div className='absolute hidden top-0 right-0 left-0 bottom-0 bg-black/10 rounded-full group-hover:flex items-center justify-center cursor-pointer'>
            <img src={assets.edit_icon} alt='' />
          </div>
        </label>
      </div>

      {image && (
        <button className='absolute top-0 right-0 flex p-2 gap-1 bg-primary/10 text-primary cursor-pointer' onClick={updateImage}>
          Save <img src={assets.check_icon} width={13} alt='' />
        </button>
      )}

      <p className='mt-2 text-base max-md:hidden'>{user?.name}</p>

      <div className='w-full'>
        {ownerMenuLinks.map((link, index) => (
          <NavLink
            key={index}
            to={link.path}
            className={`relative flex items-center gap-2 w-full py-3 pl-4 first:mt-6 ${link.path === location.pathname ? 'bg-primary/10 text-primary' : 'text-gray-600'}`}
          >
            <img src={link.path === location.pathname ? link.coloredIcon : link.icon} alt='car icon' />
            <span className='max-md:hidden'>{link.name}</span>
            <div className={`${link.path === location.pathname && 'bg-primary'} w-1.5 h-8 rounded-l right-0 absolute`}></div>
          </NavLink>
        ))}
      </div>

      <div className='hidden md:block w-full px-4 mt-8'>
        <div className='rounded-2xl border border-borderColor p-4 bg-white shadow-sm'>
          <p className='text-sm font-medium text-gray-800'>Homepage Cover</p>
          <p className='text-xs text-gray-500 mt-1'>Change the hero cover image shown on the homepage.</p>

          <label htmlFor='home-cover' className='mt-4 block cursor-pointer'>
            <img
              src={coverImage ? URL.createObjectURL(coverImage) : homeSettings?.heroCoverImage || assets.banner_car_image}
              alt='Homepage cover preview'
              className='h-32 w-full rounded-xl object-cover border border-borderColor'
            />
            <input type='file' id='home-cover' accept='image/*' hidden onChange={(e) => setCoverImage(e.target.files[0])} />
          </label>

          <button
            disabled={!coverImage || isSavingCover}
            onClick={updateHomeCover}
            className='mt-4 w-full rounded-lg bg-primary px-4 py-2 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50'
          >
            {isSavingCover ? 'Saving...' : 'Save cover'}
          </button>
        </div>
      </div>

      <div className='hidden md:block w-full px-4 mt-4'>
        <div className='rounded-2xl border border-borderColor p-4 bg-white shadow-sm'>
          <p className='text-sm font-medium text-gray-800'>Homepage Gallery</p>
          <p className='text-xs text-gray-500 mt-1'>Upload multiple photos for the auto-scrolling hero gallery.</p>

          <label htmlFor='home-gallery' className='mt-4 flex min-h-28 cursor-pointer items-center justify-center rounded-xl border border-dashed border-borderColor bg-light px-4 text-center text-xs text-gray-500'>
            {galleryImages.length ? `${galleryImages.length} images selected` : 'Choose multiple images'}
          </label>
          <input
            type='file'
            id='home-gallery'
            accept='image/*'
            multiple
            hidden
            onChange={(e) => setGalleryImages(Array.from(e.target.files || []))}
          />

          <div className='mt-4 grid grid-cols-2 gap-2'>
            {(galleryImages.length ? galleryImages.map((file) => URL.createObjectURL(file)) : homeSettings?.heroGalleryImages || []).slice(0, 4).map((image, index) => (
              <img key={`${image}-${index}`} src={image} alt='Gallery preview' className='h-20 w-full rounded-lg object-cover border border-borderColor' />
            ))}
          </div>

          <button
            disabled={!galleryImages.length || isSavingGallery}
            onClick={updateHomeGallery}
            className='mt-4 w-full rounded-lg bg-primary px-4 py-2 text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-50'
          >
            {isSavingGallery ? 'Saving...' : 'Save gallery'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
