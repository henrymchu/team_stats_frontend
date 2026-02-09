import { useState, useEffect, useMemo, useRef } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import axios from 'axios'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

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

const statOptions = [
  { key: 'points', label: 'Points Per Game', endpoint: '/api/chart/bar/points/' },
  { key: 'steals', label: 'Steals Per Game', endpoint: '/api/chart/bar/steals/' },
  { key: 'rebounds', label: 'Rebounds Per Game', endpoint: '/api/chart/bar/rebounds/' },
  { key: 'wins', label: 'Total Wins', endpoint: '/api/chart/bar/wins/' },
]

const LOGO_SIZE = 20

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export default function BarChart() {
  const [rawData, setRawData] = useState(null)
  const [logos, setLogos] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [conference, setConference] = useState('all')
  const [stat, setStat] = useState('points')
  const logosRef = useRef({})

  useEffect(() => {
    axios
      .get('/api/teams/logos/')
      .then(async (response) => {
        const imageMap = {}
        await Promise.all(
          response.data.teams.map(async (team) => {
            const img = await loadImage(team.logo)
            if (img) imageMap[team.name] = img
          })
        )
        setLogos(imageMap)
        logosRef.current = imageMap
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const endpoint = statOptions.find((s) => s.key === stat).endpoint
    axios
      .get(endpoint)
      .then((response) => {
        setRawData(response.data)
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [stat])

  const currentStat = statOptions.find((s) => s.key === stat)

  const logoPlugin = useMemo(() => ({
    id: 'logoPlugin',
    afterDraw(chart) {
      const logoMap = logosRef.current
      if (!logoMap || Object.keys(logoMap).length === 0) return

      const { ctx } = chart
      const yAxis = chart.scales.y
      const labels = chart.data.labels

      labels.forEach((label, i) => {
        const img = logoMap[label]
        if (!img) return
        const y = yAxis.getPixelForTick(i)
        const x = yAxis.left - LOGO_SIZE - 4
        ctx.drawImage(img, x, y - LOGO_SIZE / 2, LOGO_SIZE, LOGO_SIZE)
      })
    },
  }), [])

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    layout: {
      padding: {
        left: LOGO_SIZE + 8,
      },
    },
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `NBA Teams - ${currentStat.label}`,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        title: {
          display: true,
          text: currentStat.label,
        },
      },
    },
  }), [currentStat])

  const chartData = useMemo(() => {
    if (!rawData) return null

    const filterSet =
      conference === 'east' ? easternTeams :
      conference === 'west' ? westernTeams :
      null

    let indices = rawData.labels
      .map((label, i) => (!filterSet || filterSet.has(label)) ? i : -1)
      .filter((i) => i !== -1)

    if (stat === 'wins') {
      indices.sort((a, b) => rawData.datasets[0].data[b] - rawData.datasets[0].data[a])
    }

    const colorMap = {
      all: { bg: 'rgba(59, 130, 246, 0.7)', border: 'rgb(59, 130, 246)' },
      east: { bg: 'rgba(34, 197, 94, 0.7)', border: 'rgb(34, 197, 94)' },
      west: { bg: 'rgba(239, 68, 68, 0.7)', border: 'rgb(239, 68, 68)' },
    }
    const { bg, border } = colorMap[conference]
    const bgColors = indices.map(() => bg)
    const borderColors = indices.map(() => border)

    return {
      labels: indices.map((i) => rawData.labels[i]),
      datasets: rawData.datasets.map((dataset) => ({
        ...dataset,
        data: indices.map((i) => dataset.data[i]),
        backgroundColor: bgColors,
        borderColor: borderColors,
        borderWidth: 1,
      })),
    }
  }, [rawData, conference])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <p className="text-gray-500 text-lg">Loading chart data...</p>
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

  const chartHeight = conference === 'all' ? 800 : 450

  return (
    <div>
      <div className="mb-4 space-y-3">
        <div>
          <select
            value={stat}
            onChange={(e) => setStat(e.target.value)}
            className="px-4 py-2 rounded-md text-sm font-medium border border-gray-300 bg-gray-100 text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            {statOptions.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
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
      </div>
      <div style={{ height: `${chartHeight}px` }}>
        <Bar options={chartOptions} data={chartData} plugins={[logoPlugin]} />
      </div>
    </div>
  )
}
