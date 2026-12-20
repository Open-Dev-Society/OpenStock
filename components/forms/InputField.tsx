import React from 'react'
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import PasswordInput from "@/components/forms/PasswordInput";
import {cn} from "@/lib/utils";

const InputField = ({name, label, placeholder, type ="text", register, error, validation, disabled, value, autoComplete}: FormInputProps) => {
    const field = {
        id: name,
        placeholder,
        disabled,
        value,
        autoComplete,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${name}-error` : undefined,
        ...register(name, validation),
    };
    return (
        <div className="space-y-2">
            <Label htmlFor={name} className="form-label">
                {label}
            </Label>
            {type === 'password'
                ? <PasswordInput {...field} className="form-input w-full border outline-none" />
                : <Input type={type} {...field} className={cn('form-input', {'opacity-50 cursor-not-allowed': disabled})} />}
            {error && <p id={`${name}-error`} className="text-[13px] text-down">{error.message}</p>}
        </div>
    )
}
export default InputField
