import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import EntryModal from './components/EntryModal'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import About from './pages/About'
import Gallery from './pages/Gallery'
import Projects from './pages/Projects'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Resources from './pages/Resources'
import Admin from './pages/Admin'
import Departments from './pages/Departments'
import './styles/header.css'
import './styles/homePage.css'
import './styles/aboutPage.css'
import './styles/galleryPage.css'
import './styles/loginPage.css'
import './styles/admin.css'
import './styles/dashboard.css'
import './styles/profile.css'
import './styles/resources.css'
import './styles/projects.css'
import './styles/departments.css'

const HIDE_HEADER = ['/login', '/signup']
const SHOW_FOOTER = ['/']

function Layout() {
  const location = useLocation()
  const hideHeader = HIDE_HEADER.includes(location.pathname)
  const showFooter = SHOW_FOOTER.includes(location.pathname)

  return (
    <>
      <EntryModal />
      {!hideHeader && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/resources" element={<ProtectedRoute><Resources /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><Admin /></ProtectedRoute>} />
      </Routes>
      {showFooter && <Footer />}
    </>
  )
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  )
}

export default App
