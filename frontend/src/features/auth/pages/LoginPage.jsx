import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';

export const LoginPage = () => {
    const navigate = useNavigate();
    const { signIn } = useAuth();

    const handleDemoAccess = () => {
        signIn({ name: 'Khách', email: 'demo@bamatong.local' });
        navigate('/dashboard');
    };

    return (
        <main className='auth-page'>
            <section className='auth-card'>
                <Link className='auth-card__brand' to='/'><span className='brand-mark'>B</span>Bamatong</Link>
                <p className='eyebrow'>Tài khoản</p>
                <h1>Đăng nhập</h1>
                <p>Chức năng xác thực sẽ được triển khai trong phase kế tiếp.</p>
                <Button onClick={handleDemoAccess}>Xem giao diện mẫu</Button>
                <Link className='text-link' to='/auth/register'>Chưa có tài khoản? Đăng ký</Link>
            </section>
        </main>
    );
};
