import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { useAppContext } from '../context/AppContext'

const Banner = ({ content }) => {
  const { navigate } = useAppContext()

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true, amount: 0.3 }}
      className='flex flex-col md:flex-row md:items-center items-center justify-between gap-8 px-8 md:px-14 py-10 bg-gradient-to-r from-[#0558FE] via-[#3979FF] to-[#A9CFFF] max-w-6xl mx-3 md:mx-auto rounded-3xl overflow-hidden'
    >
      <div className='text-white max-w-2xl'>
        <p className='text-sm uppercase tracking-[0.25em] text-white/75'>For car owners</p>
        <h2 className='text-3xl md:text-4xl font-semibold mt-3'>{content?.title}</h2>
        <p className='mt-3 text-white/90'>{content?.description}</p>
        <p className='max-w-130 mt-2 text-white/80'>{content?.highlight}</p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            navigate('/owner')
            scrollTo(0, 0)
          }}
          className='px-6 py-2 bg-white hover:bg-slate-100 transition-all text-primary rounded-lg text-sm mt-6 cursor-pointer'
        >
          {content?.buttonText || 'List your car'}
        </motion.button>
      </div>

      <motion.div
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        viewport={{ once: true }}
        className='group relative'
      >
        <div className='absolute inset-x-8 bottom-0 h-8 rounded-full bg-black/20 blur-2xl transition-all duration-500 group-hover:bg-black/35 group-hover:blur-3xl' />
        <motion.img
          whileHover={{ y: -6, scale: 1.02 }}
          src={assets.banner_car_image}
          alt='car'
          className='relative max-h-52 md:max-h-60 transition-all duration-500 drop-shadow-[0_18px_24px_rgba(0,0,0,0.18)] group-hover:drop-shadow-[0_28px_34px_rgba(0,0,0,0.32)]'
        />
      </motion.div>
    </motion.div>
  )
}

export default Banner
