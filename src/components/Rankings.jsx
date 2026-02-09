import { useState, useEffect } from 'react'
import axios from 'axios'

export default function Rankings() {
  const [rankings, setRankings] = useState(null)
  const [logos, setLogos] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      axios.get('/api/teams/rankings/'),
      axios.get('/api/teams/logos/'),
    ])
      .then(([rankingsRes, logosRes]) => {
        setRankings(rankingsRes.data.rankings)
        const logoMap = {}
        logosRes.data.teams.forEach((t) => {
          logoMap[t.name] = t.logo
        })
        setLogos(logoMap)
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500 text-lg">Loading rankings...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-red-500 text-lg">Error: {error}</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-gray-100 text-gray-600">
          <tr>
            <th className="px-4 py-3">Rank</th>
            <th className="px-4 py-3">Team</th>
            <th className="px-4 py-3 text-right">Score</th>
            <th className="px-4 py-3 text-right">Wins</th>
            <th className="px-4 py-3 text-right">PPG</th>
            <th className="px-4 py-3 text-right">SPG</th>
            <th className="px-4 py-3 text-right">RPG</th>
          </tr>
        </thead>
        <tbody>
          {rankings.map((entry) => (
            <tr key={entry.team} className="border-b border-gray-200 hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">{entry.rank}</td>
              <td className="px-4 py-3 flex items-center gap-2">
                {logos[entry.team] && (
                  <img src={logos[entry.team]} alt="" className="w-6 h-6" />
                )}
                {entry.team}
              </td>
              <td className="px-4 py-3 text-right">{entry.score.toFixed(4)}</td>
              <td className="px-4 py-3 text-right">{entry.wins}</td>
              <td className="px-4 py-3 text-right">{entry.points_per_game}</td>
              <td className="px-4 py-3 text-right">{entry.steals_per_game}</td>
              <td className="px-4 py-3 text-right">{entry.rebounds_per_game}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
