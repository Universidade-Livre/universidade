"use client";

import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { PasswordInput } from "@/shared/components/ui/password-input";
import { ComponentProps, useId } from "react";
import { FieldValues, Path, useFormContext } from "react-hook-form";

interface FormTextFieldProps<T extends FieldValues>
  extends Omit<ComponentProps<typeof Input>, "name" | "id"> {
  name: Path<T>;
  label: string;
}

export function FormTextField<T extends FieldValues>({
  name,
  label,
  readOnly,
  ...inputProps
}: FormTextFieldProps<T>) {
  const id = useId();
  const errorId = `${id}-error`;

  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<T>();

  const fieldError = errors[name];
  const errorMessage =
    typeof fieldError?.message === "string" ? fieldError.message : undefined;

  const { type, ...restInputProps } = inputProps;
  const sharedProps = {
    id,
    readOnly: readOnly || isSubmitting,
    "aria-invalid": Boolean(errorMessage),
    "aria-describedby": errorMessage ? errorId : undefined,
    ...restInputProps,
    ...register(name),
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground/90">
        {label}
      </Label>
      {type === "password" ? (
        <PasswordInput {...sharedProps} />
      ) : (
        <Input type={type} {...sharedProps} />
      )}
      {errorMessage && (
        <p id={errorId} className="text-xs text-destructive" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}