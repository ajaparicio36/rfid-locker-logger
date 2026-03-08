/**
 * RFIDInput Component
 *
 * Manual RFID input for development mode
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RFIDInputProps {
  label: string;
  onSubmit: (rfid: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function RFIDInput({
  label,
  onSubmit,
  placeholder = "Enter RFID...",
  disabled = false,
}: RFIDInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value.trim());
      setValue("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label
          htmlFor="rfid-input"
          className="uppercase font-bold tracking-widest text-navy"
        >
          {label}
        </Label>
        <Input
          id="rfid-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="text-lg h-12"
          autoFocus
        />
      </div>
      <Button
        type="submit"
        disabled={!value.trim() || disabled}
        className="w-full h-12 text-lg font-black uppercase tracking-widest"
      >
        Submit
      </Button>
    </form>
  );
}
