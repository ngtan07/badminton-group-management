import {
    BadgeDollarSign,
    CalendarDays,
    ChevronDown,
    CircleDollarSign,
    LayoutDashboard,
    Menu,
    Package,
    Settings,
    UsersRound,
    X,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const primaryNavigation = [
    { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/groups', label: 'Nhóm của tôi', icon: UsersRound },
    { to: '/finance', label: 'Tài chính', icon: CircleDollarSign },
];

const groupNavigation = [
    { to: '/groups/demo/sessions', label: 'Buổi chơi', icon: CalendarDays },
    { to: '/groups/demo/inventory', label: 'Kho cầu', icon: Package },
    { to: '/groups/demo/finance', label: 'Công nợ nhóm', icon: BadgeDollarSign },
];

const NavigationItem = ({ item, onNavigate }) => {
    const Icon = item.icon;

    return (
        <NavLink
            className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
            onClick={onNavigate}
            to={item.to}
        >
            <Icon aria-hidden='true' size={18} />
            <span>{item.label}</span>
        </NavLink>
    );
};

export const AppShell = () => {
    const [isNavigationOpen, setNavigationOpen] = useState(false);
    const { user } = useAuth();
    const closeNavigation = () => setNavigationOpen(false);
    const userInitial = user?.name?.trim().charAt(0).toUpperCase() || '?';

    return (
        <div className='app-shell'>
            <button
                aria-label='Đóng điều hướng'
                className={`navigation-backdrop${isNavigationOpen ? ' navigation-backdrop--visible' : ''}`}
                onClick={closeNavigation}
                type='button'
            />
            <aside className={`sidebar${isNavigationOpen ? ' sidebar--open' : ''}`}>
                <div className='sidebar__brand'>
                    <span className='brand-mark' aria-hidden='true'>B</span>
                    <span>Bamatong</span>
                    <button aria-label='Đóng điều hướng' className='sidebar__close' onClick={closeNavigation} type='button'>
                        <X size={20} />
                    </button>
                </div>
                <nav aria-label='Điều hướng chính' className='sidebar__navigation'>
                    <p className='sidebar__label'>Cá nhân</p>
                    {primaryNavigation.map((item) => <NavigationItem item={item} key={item.to} onNavigate={closeNavigation} />)}
                    <p className='sidebar__label'>Nhóm hiện tại</p>
                    <button className='group-switcher' type='button'>
                        <span className='group-switcher__avatar'>BT</span>
                        <span><strong>Badminton Thứ Ba</strong><small>12 thành viên</small></span>
                        <ChevronDown aria-hidden='true' size={16} />
                    </button>
                    {groupNavigation.map((item) => <NavigationItem item={item} key={item.to} onNavigate={closeNavigation} />)}
                </nav>
                <NavLink className='sidebar__link sidebar__link--bottom' onClick={closeNavigation} to='/profile'>
                    <Settings aria-hidden='true' size={18} />
                    <span>Hồ sơ & cài đặt</span>
                </NavLink>
            </aside>
            <div className='app-shell__content'>
                <header className='topbar'>
                    <button aria-label='Mở điều hướng' className='topbar__menu' onClick={() => setNavigationOpen(true)} type='button'>
                        <Menu size={22} />
                    </button>
                    <div className='topbar__context'><span>Không gian làm việc</span><strong>Badminton Thứ Ba</strong></div>
                    <div className='topbar__user' aria-label={user ? `Tài khoản ${user.name}` : 'Tài khoản chưa đăng nhập'}>{userInitial}</div>
                </header>
                <main className='page-content'>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
