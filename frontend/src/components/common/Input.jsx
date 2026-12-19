function Input({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    name,
    required = false,
}) {
    return (
        <div className="input-group">
            <label htmlFor={name}>{label}</label>

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
            />
        </div>
    );
}

export default Input;