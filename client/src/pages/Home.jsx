import React from 'react'
import Hero from '../components/Hero'
import FeaturedSection from '../components/FeaturedSection'
import Banner from '../components/Banner'
import Testimonial from '../components/Testimonial'
import Newsletter from '../components/Newsletter'
import { useAppContext } from '../context/AppContext'

const Home = () => {
  const { cars, homeSettings, currency } = useAppContext()

  const availableCars = cars.filter((car) => car.isAvaliable)
  const featuredCars = availableCars.slice(0, 3)
  const locations = [...new Set(cars.map((car) => car.location).filter(Boolean))]
  const categories = [...new Set(cars.map((car) => car.category).filter(Boolean))]
  const totalFleet = cars.length
  const avgPrice =
    totalFleet > 0
      ? Math.round(cars.reduce((sum, car) => sum + Number(car.pricePerDay || 0), 0) / totalFleet)
      : 0

  const heroContent = {
    title: totalFleet ? `${totalFleet}+ cars ready for your next trip` : 'Luxury cars on rent',
    subTitle: totalFleet
      ? `Choose from ${categories.length || 1} categories across ${locations.length || 1} popular pickup points.`
      : 'Pick your location, select dates, and book a premium car in minutes.',
    coverImage: homeSettings?.heroCoverImage || '',
    galleryImages:
      homeSettings?.heroGalleryImages?.length
        ? homeSettings.heroGalleryImages
        : featuredCars.map((car) => car.image).filter(Boolean),
    stats: [
      { label: 'Available Now', value: availableCars.length || 0 },
      { label: 'Locations', value: locations.length || 0 },
      { label: 'Avg / Day', value: avgPrice ? `${currency}${avgPrice}` : 'Live' },
    ],
  }

  const bannerContent = {
    title: totalFleet ? `List your car and join a ${totalFleet}+ vehicle marketplace` : 'Do you own a luxury car?',
    description: totalFleet
      ? `Hosts are already reaching renters across ${locations.slice(0, 3).join(', ') || 'top cities'} with secure bookings and verified customers.`
      : 'Monetize your vehicle effortlessly by listing it on CarRental.',
    highlight: availableCars.length
      ? `${availableCars.length} cars are currently visible to renters on the platform.`
      : 'We take care of insurance, driver verification and secure payments.',
    buttonText: 'List your car',
  }

  const insightCards = featuredCars.length
    ? featuredCars.map((car) => ({
        id: car._id,
        title: `${car.brand} ${car.model}`,
        meta: `${car.category} • ${car.location}`,
        description: `Popular for ${car.transmission?.toLowerCase() || 'smooth'} drives with pricing from ${currency}${car.pricePerDay}/day.`,
        image: car.image,
      }))
    : [
        {
          id: 'loading-1',
          title: 'Fresh inventory',
          meta: 'Live updates',
          description: 'Vehicles and pricing will appear here as soon as the fleet loads.',
          image: '',
        },
      ]

  const newsletterContent = {
    title: totalFleet ? `Track offers across ${locations.length || 1} cities` : 'Never miss a deal!',
    subTitle: totalFleet
      ? `Get alerts for new ${categories[0] || 'premium'} arrivals, weekend deals, and updates on ${totalFleet}+ listed cars.`
      : 'Subscribe to get the latest offers, new arrivals, and exclusive discounts.',
  }

  return (
    <>
      <Hero content={heroContent} />
      <FeaturedSection />
      <Banner content={bannerContent} />
      <Testimonial cards={insightCards} />
      <Newsletter content={newsletterContent} />
    </>
  )
}

export default Home
