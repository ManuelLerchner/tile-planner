import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import NumberInput from "./NumberInput";

function setup(start: number, format?: (value: number) => string) {
  const onChange = jest.fn();
  function Field() {
    const [value, setValue] = useState(start);
    return (
      <NumberInput
        aria-label="size"
        min={0.1}
        format={format}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  }
  render(<Field />);
  const input = screen.getByLabelText("size") as HTMLInputElement;
  const type = (value: string) => fireEvent.change(input, { target: { value } });
  return { input, onChange, type };
}

test("shows one decimal place, but leaves the text alone while typing", () => {
  const { input, onChange, type } = setup(30);
  expect(input.value).toBe("30.0");
  type("29");
  expect(input.value).toBe("29");
  type("29.84");
  expect(onChange).toHaveBeenLastCalledWith(29.8);
  fireEvent.blur(input);
  expect(input.value).toBe("29.8");
});

test("ignores invalid input and restores the last number", () => {
  const { input, onChange, type } = setup(30);
  type("");
  type("0");
  type("-5");
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.blur(input);
  expect(input.value).toBe("30.0");
});

test("accepts another format", () => {
  expect(setup(2, String).input.value).toBe("2");
});
