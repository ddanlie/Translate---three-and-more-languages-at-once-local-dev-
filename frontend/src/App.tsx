import { Route, Routes } from 'react-router'
//import Demo from './pages/Demo'
import Home from './pages/Home'
import LandingLayout from './components/layouts/LandingLayout'
import About from './pages/About'

function App() {
  return (
    <Routes>
      {/* <Route path="/" element={<Demo />} /> */}
      <Route path="/" element={
          <LandingLayout routes={[
          {name: 'Home', route: "/"},
          // {name: 'Cards', route: "/cards"},
          // {name: 'History', route: "/history"},
          {name: 'About', route: "/about"},
        ]} />
      }>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Route>
    </Routes>
  )
}

export default App
