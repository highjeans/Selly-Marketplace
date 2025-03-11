import React from "react";
import { FieldValues, useController, UseControllerProps } from "react-hook-form";
import { twMerge } from "tailwind-merge";

type EnumLike = Record<string, string | number>;
type DropdownProps<E extends EnumLike, T extends FieldValues> = {
  options: E,
  icons: (variant: keyof E) => React.ReactNode
} & UseControllerProps<T> & React.SelectHTMLAttributes<HTMLSelectElement>

export function Dropdown<E extends EnumLike, T extends FieldValues>(props: DropdownProps<E, T>): React.ReactNode {
  const fmt = (v: keyof E) => v.toString().charAt(0).toUpperCase() + v.toString().slice(1).toLowerCase();
  const keys = Object.keys(props.options) as (keyof E)[];
  const initial = keys.find(k => props.options[k] === props.defaultValue);


  const { field } = useController(props);
  const [isDown, setIsDown] = React.useState(false);
  const [selected, setSelected] = React.useState<keyof E>(initial ? initial : keys[0]);

  const ShowKey = ({k}: {k: keyof E}) => <>{fmt(k)}{props.icons(k)}</>
  const showOption = (opt: keyof E, i: number) => {
    const handleSelect = () => {
      field.onChange(props.options[opt]);
      setSelected(opt);
      setIsDown(false);
    }
    return <div className="bg-blue-1" onClick={handleSelect} key={i}><ShowKey k={opt} /></div>
  }

  return <>
    <button className={twMerge("bg-blue-1",props.className)} onClick={_ => setIsDown(true)} type="button"><ShowKey k={selected}/></button>
    { isDown ? <div>{keys.filter(v => typeof v === "string").map(showOption)}</div> : undefined }
  </>
}

