import AllGames from '@/components/webiste/allgames'
import CalendarView from '@/components/webiste/calanderview'
import HeroSection from '@/components/webiste/hero-section'
import ResultsComponent from '@/components/webiste/results'
import Navbar from '@/pageComponents/home/navbar'
import PredictionsComponent from '@/pageComponents/home/Predictions'
import ScoresSection from '@/pageComponents/home/score'
import React from 'react'

export default function page() {
  return (
    <div>
        {/* <ScoresSection /> */}
        <HeroSection />
        <ResultsComponent />
        <AllGames />
        <PredictionsComponent />
        <CalendarView />

    </div>
  )
}
