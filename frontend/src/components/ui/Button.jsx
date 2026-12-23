const VARIANTS = {
    primary: 'button button--primary',
    secondary: 'button button--secondary',
    ghost: 'button button--ghost',
};

export const Button = ({
    as: Component = 'button',
    children,
    className = '',
    variant = 'primary',
    type = 'button',
    ...props
}) => (
    <Component className={`${VARIANTS[variant]} ${className}`.trim()} type={Component === 'button' ? type : undefined} {...props}>
        {children}
    </Component>
);
