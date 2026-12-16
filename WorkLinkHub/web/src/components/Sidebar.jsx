import { NavLink } from 'react-router-dom';
import en from '../content/en.js';
export default function Sidebar({ items = [], title = en.components.menu }) { return <aside className="sidebar"><p className="sidebar-title">{title}</p><nav>{items.map(item => <NavLink key={item.to} to={item.to} end={item.end}>{item.icon}{item.label}</NavLink>)}</nav></aside>; }
