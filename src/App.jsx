import { Routes, Route, NavLink } from 'react-router-dom'
import LineChart from './components/LineChart'
import BarChart from './components/BarChart'
import Rankings from './components/Rankings'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow mb-8">
        <div className="max-w-4xl mx-auto px-8 py-4 flex gap-6">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-lg font-medium ${isActive ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`
            }
          >
            Revenue & Expenses
          </NavLink>
          <NavLink
            to="/nba"
            className={({ isActive }) =>
              `text-lg font-medium ${isActive ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`
            }
          >
            NBA Stats
          </NavLink>
          <NavLink
            to="/rankings"
            className={({ isActive }) =>
              `text-lg font-medium ${isActive ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'}`
            }
          >
            Team Rankings
          </NavLink>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-8 pb-8">
        <Routes>
          <Route
            path="/"
            element={
              <div className="bg-white rounded-lg shadow p-6">
                <LineChart />
              </div>
            }
          />
          <Route
            path="/nba"
            element={
              <div className="bg-white rounded-lg shadow p-6">
                <BarChart />
              </div>
            }
          />
          <Route
            path="/rankings"
            element={
              <div className="bg-white rounded-lg shadow p-6">
                <Rankings />
              </div>
            }
          />
        </Routes>
      </div>
    </div>
  )
}

export default App
