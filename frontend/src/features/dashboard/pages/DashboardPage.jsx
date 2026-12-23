import { ArrowDownRight, ArrowUpRight, CalendarDays, CircleDollarSign, UsersRound, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';

const metrics = [
    { label: 'Quỹ nhóm', value: '—', detail: 'Sẽ đồng bộ khi kết nối API', icon: WalletCards, tone: 'emerald' },
    { label: 'Công nợ của bạn', value: '—', detail: 'Chưa có dữ liệu tài chính', icon: CircleDollarSign, tone: 'amber' },
    { label: 'Buổi chơi tháng này', value: '—', detail: 'Chưa có dữ liệu buổi chơi', icon: CalendarDays, tone: 'blue' },
    { label: 'Thành viên hoạt động', value: '—', detail: 'Chưa có dữ liệu thành viên', icon: UsersRound, tone: 'violet' },
];

export const DashboardPage = () => (
    <section className='dashboard-page'>
        <header className='page-header'>
            <div>
                <p className='eyebrow'>Tổng quan</p>
                <h1>Chào mừng đến Bamatong</h1>
                <p className='page-header__description'>Theo dõi buổi chơi, chi phí và công nợ của nhóm trong một nơi.</p>
            </div>
            <Button as={Link} to='/groups'>Xem các nhóm</Button>
        </header>

        <div className='metric-grid'>
            {metrics.map(({ detail, icon: Icon, label, tone, value }) => (
                <article className='metric-card' key={label}>
                    <div className={`metric-card__icon metric-card__icon--${tone}`}><Icon aria-hidden='true' size={19} /></div>
                    <p>{label}</p>
                    <strong>{value}</strong>
                    <small>{detail}</small>
                </article>
            ))}
        </div>

        <div className='dashboard-grid'>
            <section className='surface-card surface-card--empty'>
                <div className='surface-card__heading'>
                    <div><h2>Hoạt động gần đây</h2><p>Buổi chơi và giao dịch mới nhất của nhóm.</p></div>
                    <span className='status-dot status-dot--muted'>Chờ kết nối API</span>
                </div>
                <div className='empty-state'>
                    <CalendarDays aria-hidden='true' size={30} />
                    <h3>Chưa có hoạt động để hiển thị</h3>
                    <p>Dữ liệu sẽ xuất hiện tại đây sau khi các module buổi chơi và tài chính được hoàn thiện.</p>
                </div>
            </section>
            <section className='surface-card quick-actions'>
                <div className='surface-card__heading'><div><h2>Thao tác nhanh</h2><p>Các tính năng sẽ được mở dần theo từng phase.</p></div></div>
                <Link className='quick-action' to='/groups/demo/sessions'><span><CalendarDays size={18} />Quản lý buổi chơi</span><ArrowUpRight size={18} /></Link>
                <Link className='quick-action' to='/groups/demo/finance'><span><CircleDollarSign size={18} />Xem công nợ nhóm</span><ArrowDownRight size={18} /></Link>
            </section>
        </div>
    </section>
);
