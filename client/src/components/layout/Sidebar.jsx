import { NavLink } from 'react-router-dom';

const links = [
  { to: '/icps', label: 'ICPs & Personas', icon: '🎯' },
  { to: '/accounts', label: 'Target Accounts', icon: '🏢' },
];

export default function Sidebar() {
  return (
    <aside className="w-56 bg-gray-900 text-white flex flex-col min-h-screen shrink-0">
      <div className="px-5 py-6 border-b border-gray-700">
        <h1 className="text-base font-bold text-white leading-tight">SDR Targeting</h1>
        <p className="text-xs text-gray-400 mt-1">AI-powered sales intelligence</p>
      </div>
      <nav className="flex-1 p-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors ${
                isActive ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
