import { useState } from 'react'
import { Landing } from './components/Landing'
import { Wrapped } from './components/Wrapped'
import { parseIMDBCSV, getWrappedData } from './imdbParser'
import type { WrappedData } from './types'

function App() {
  const [wrappedData, setWrappedData] = useState<WrappedData | null>(null)
  const [apiKey, setApiKey] = useState('')

  const handleDataLoaded = (csvContent: string, key: string, year: number) => {
    const ratings = parseIMDBCSV(csvContent)
    const data = getWrappedData(ratings, year)

    if (data) {
      setWrappedData(data)
      setApiKey(key)
    } else {
      alert(`No ratings found for the year ${year}. Try another year or check your CSV.`)
    }
  }

  return (
    <div className="w-full min-h-screen bg-black text-white">
      {!wrappedData ? (
        <Landing onDataLoaded={handleDataLoaded} />
      ) : (
        <Wrapped data={wrappedData} apiKey={apiKey} />
      )}
    </div>
  )
}

export default App
