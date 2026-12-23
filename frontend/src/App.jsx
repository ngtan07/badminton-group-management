import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PagePlaceholder } from './components/common/PagePlaceholder';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { AppShell } from './layouts/AppShell';

const PlaceholderRoute = ({ description, title }) => <PagePlaceholder description={description} title={title} />;

const App = () => (
    <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route path='/auth/login' element={<LoginPage />} />
                <Route path='/auth/register' element={<RegisterPage />} />
                <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
                    <Route path='/dashboard' element={<DashboardPage />} />
                    <Route path='/groups' element={<PlaceholderRoute title='Nhóm của tôi' description='Quản lý nhiều nhóm cầu lông với dữ liệu độc lập sẽ được triển khai trong module Nhóm.' />} />
                    <Route path='/finance' element={<PlaceholderRoute title='Tài chính cá nhân' description='Công nợ và lịch sử thanh toán cá nhân sẽ xuất hiện ở đây.' />} />
                    <Route path='/groups/:groupId/sessions' element={<PlaceholderRoute title='Buổi chơi' description='Tạo, quản lý người tham gia và chốt buổi chơi trong module Buổi chơi.' />} />
                    <Route path='/groups/:groupId/inventory' element={<PlaceholderRoute title='Kho cầu' description='Theo dõi tồn kho theo lô và lịch sử nhập xuất trong module Kho cầu.' />} />
                    <Route path='/groups/:groupId/finance' element={<PlaceholderRoute title='Công nợ nhóm' description='Chi tiết quỹ, công nợ và thanh toán nhóm sẽ được triển khai trong module Tài chính.' />} />
                    <Route path='/profile' element={<PlaceholderRoute title='Hồ sơ & cài đặt' description='Quản lý thông tin tài khoản và thiết lập ứng dụng sẽ được triển khai sau xác thực.' />} />
                </Route>
                <Route path='*' element={<Navigate replace to='/dashboard' />} />
            </Routes>
        </AuthProvider>
    </BrowserRouter>
);

export default App;
