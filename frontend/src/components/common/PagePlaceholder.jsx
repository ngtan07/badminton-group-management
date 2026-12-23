import { Construction } from 'lucide-react';

export const PagePlaceholder = ({ description, title }) => (
    <section className='placeholder-card'>
        <div className='placeholder-card__icon' aria-hidden='true'>
            <Construction size={22} />
        </div>
        <p className='eyebrow'>Đang phát triển</p>
        <h1>{title}</h1>
        <p>{description}</p>
    </section>
);
