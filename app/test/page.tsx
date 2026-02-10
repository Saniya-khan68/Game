import HeroSection from '@/pageComponents/home/hero'
import Navbar from '@/pageComponents/home/navbar'
import ScoresSection from '@/pageComponents/home/score'
import React from 'react'

export default function page() {
  return (
    <div>
        <Navbar />
        

        <HeroSection />
        <ScoresSection />

    </div>
  )
}
