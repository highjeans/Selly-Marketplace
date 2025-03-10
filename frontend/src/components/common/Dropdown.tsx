import React from "react";
import { FieldValues, useController, UseControllerProps } from "react-hook-form";

type EnumLike = Record<string, string | number>;
type DropdownProps<E extends EnumLike, T extends FieldValues> = {
  options: E,
  icons: (variant: keyof E) => React.ReactNode
} & UseControllerProps<T>

export function Dropdown<E extends EnumLike, T extends FieldValues>(props: DropdownProps<E, T>): React.ReactNode {
  const { field } = useController(props);

  const showOption = (opt: keyof E, i: number) => {

    const fmt = (v: string) => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
    return <div className="bg-blue-1" onClick={_ => {
      console.log("clicked: " + opt.toString()); field.onChange(opt)
    }} key={i}>{fmt(opt.toString())}{props.icons(opt)}</div>
  }

  const z = Object.keys(props.options).slice(Object.keys(props.options).length / 2);
  return <>
    <div>{z.map(showOption)}</div>
  </>
}
