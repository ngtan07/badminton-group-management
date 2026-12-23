import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useAuth } from '../../../hooks/useAuth';

export const RegisterPage = () => {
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
                <h1>Tạo tài khoản</h1>
                <p>Biểu mẫu đăng ký được giữ lại cho module xác thực, chưa kết nối với backend trong Phase 1.</p>
                <Button onClick={handleDemoAccess}>Xem giao diện mẫu</Button>
                <Link className='text-link' to='/auth/login'>Đã có tài khoản? Đăng nhập</Link>
            </section>
        </main>
    );
};
