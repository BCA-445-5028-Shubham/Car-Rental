import React from 'react'
import Title from './Title'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'

const Testimonial = ({ cards = [] }) => {
  return (
    <div className='py-28 px-6 md:px-16 lg:px-24 xl:px-44 bg-white'>
      <Title
        title='Live Fleet Highlights'
        subTitle='Homepage cards now pull from your current inventory, so this section updates automatically when cars change.'
      />

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-18'>
        {cards.map((card, index) => (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.15, ease: 'easeOut' }}
            viewport={{ once: true, amount: 0.3 }}
            key={card.id}
            className='group bg-white rounded-2xl shadow-lg hover:-translate-y-1 transition-all duration-500 overflow-hidden border border-slate-100'
          >
            {card.image ? (
              <div className='relative overflow-hidden'>
                <div className='pointer-events-none absolute inset-x-10 bottom-4 h-8 rounded-full bg-slate-900/0 blur-2xl transition-all duration-500 group-hover:bg-slate-900/25' />
                <img
                  className='h-56 w-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:drop-shadow-[0_28px_28px_rgba(15,23,42,0.24)]'
                  src={card.image}
                  alt={card.title}
                />
              </div>
            ) : null}

            <div className='p-6'>
              <div className='flex items-center gap-3'>
                <div className='flex h-12 w-12 items-center justify-center rounded-full bg-primary/10'>
                  <img className='w-5 h-5' src={assets.star_icon} alt='highlight' />
                </div>
                <div>
                  <p className='text-xl font-medium text-slate-900'>{card.title}</p>
                  <p className='text-gray-500'>{card.meta}</p>
                </div>
              </div>

              <div className='flex items-center gap-1 mt-4'>
                {Array(5)
                  .fill(0)
                  .map((_, starIndex) => (
                    <img key={starIndex} src={assets.star_icon} alt='star-icon' />
                  ))}
              </div>

              <p className='text-gray-500 mt-4 font-light'>{card.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default Testimonial
