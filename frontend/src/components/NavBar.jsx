import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function NavBar() {
  const { token, role, logout } = useAuth()

  return (
    <header className="site-header">
      <nav className="nav-inner" aria-label="Main navigation">
        <Link className="brand" to="/">MediSlot</Link>
        <div className="nav-links">
          {token ? (
            <>
              <Link className="nav-link" to="/book">Book appointment</Link>
              <Link className="nav-link" to="/my-appointments">My appointments</Link>
              {role === 'doctor' && <Link className="nav-link" to="/doctor">Doctor panel</Link>}
              <button className="nav-button" type="button" onClick={logout}>Log out</button>
            </>
          ) : (
            <Link className="nav-link" to="/">Log in</Link>
          )}
        </div>
      </nav>
    </header>
  )
}

export default NavBar
