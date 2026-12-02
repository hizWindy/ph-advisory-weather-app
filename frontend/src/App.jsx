import React from 'react'
import CityPicker from './components/CityPicker.jsx'
import ForecastList from './components/ForecastList.jsx'
import PayoCard from './components/PayoCard.jsx'
import AlisUwi from './components/AlisUwi.jsx'
import HeatCard from './components/HeatCard.jsx'
import './App.css'

// Sections follow Joan's user flow: pick a city, see the week,
// read the payo, set Alis-Uwi, then check the heat.
function App() {
    return (
        <div className="app">
            <header className="app-header">
                <h1>PH Weather Advisory</h1>
            </header>

            <main className="app-sections">
                <CityPicker />
                <ForecastList />
                <PayoCard />
                <AlisUwi />
                <HeatCard />
            </main>

            <footer className="app-footer">
                <p>
                    Not an official forecast. Check{' '}
                    <a href="https://www.pagasa.dost.gov.ph/" target="_blank" rel="noreferrer">PAGASA</a>.
                </p>
            </footer>
        </div>
    )
}

export default App
