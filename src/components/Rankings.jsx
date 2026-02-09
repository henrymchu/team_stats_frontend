import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'

const easternTeams = new Set([
  'Atlanta Hawks', 'Boston Celtics', 'Brooklyn Nets', 'Charlotte Hornets',
  'Chicago Bulls', 'Cleveland Cavaliers', 'Detroit Pistons', 'Indiana Pacers',
  'Miami Heat', 'Milwaukee Bucks', 'New York Knicks', 'Orlando Magic',
  'Philadelphia 76ers', 'Toronto Raptors', 'Washington Wizards',
])

const westernTeams = new Set([
  'Dallas Mavericks', 'Denver Nuggets', 'Golden State Warriors',
  'Houston Rockets', 'LA Clippers', 'Los Angeles Lakers',
  'Memphis Grizzlies', 'Minnesota Timberwolves', 'New Orleans Pelicans',
  'Oklahoma City Thunder', 'Phoenix Suns', 'Portland Trail Blazers',
  'Sacramento Kings', 'San Antonio Spurs', 'Utah Jazz',
])

const conferenceFilters = [
  { key: 'all', label: 'All Teams' },
  { key: 'east', label: 'Eastern Conference' },
  { key: 'west', label: 'Western Conference' },
]

export default function Rankings() {
  const [rankings, setRankings] = useState(null)
  const [logos, setLogos] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [conference, setConference] = useState('all')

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

  const filteredRankings = useMemo(() => {
    if (!rankings) return []
    const filterSet =
      conference === 'east' ? easternTeams :
      conference === 'west' ? westernTeams :
      null
    if (!filterSet) return rankings
    return rankings.filter((entry) => filterSet.has(entry.team))
  }, [rankings, conference])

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
    <div>
      <div className="flex gap-2 mb-4">
        {conferenceFilters.map((f) => (
          <button
            key={f.key}
            onClick={() => setConference(f.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              conference === f.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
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
          {filteredRankings.map((entry, index) => (
            <tr key={entry.team} className={`border-b border-gray-200 hover:bg-gray-100 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
              <td className="px-4 py-3 font-medium">{conference === 'all' ? entry.rank : index + 1}</td>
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
    </div>
  )
}
