import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../icons.jsx'
import { preload } from '../pageLoaders.js'

// Read / Practice switch shown over the Atlas map: Read is the explorable atlas, Practice the map games on the same map, 3D the terrain of India.
export default function ModeSwitch({ region, mode }) {
  useEffect(() => { // the 3D map's code, once the flat map has settled, so that its button answers at once
    if (region !== 'india' || mode !== 'read' || navigator.connection?.saveData) return
    const t = setTimeout(() => preload('/essentials/maps/india/3d', false), 4000)
    return () => clearTimeout(t)
  }, [region, mode])
  return (
    <nav className="mode-switch" aria-label="Map mode">
      <Link to="/essentials/maps/learn"><Icon name="compass" size={15} /> Learn</Link>
      <Link to={`/essentials/maps/${region}`} className={mode === 'read' ? 'is-on' : ''} aria-current={mode === 'read' ? 'page' : undefined}>
        <Icon name="book" size={15} /> Read
      </Link>
      <Link to={`/essentials/maps/${region}/practice`} className={mode === 'practice' ? 'is-on' : ''} aria-current={mode === 'practice' ? 'page' : undefined}>
        <Icon name="target" size={15} /> Practice
      </Link>
      {region === 'india' && (
        <Link to="/essentials/maps/india/3d" className={mode === '3d' ? 'is-on' : ''} aria-current={mode === '3d' ? 'page' : undefined}>
          <Icon name="mountain" size={15} /> 3D
        </Link>
      )}
    </nav>
  )
}
