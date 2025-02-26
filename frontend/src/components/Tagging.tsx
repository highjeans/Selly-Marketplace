import env from "@/lib/env";
import React, { Reducer, ChangeEventHandler, KeyboardEventHandler, useEffect, useState } from "react";

// The reducer used to add and remove tags:
type TagAction = {toAdd: string, key: "add"} 
               | {removeAt: number, key: "remove"};
export const tagEditorReducer: Reducer<string[], TagAction> = (st,action) => {
  if (action.key === "add")
    return st.concat(action.toAdd);

  const front = st.slice(0,action.removeAt);
  const rest = st.slice(action.removeAt + 1, st.length);
  return front.concat(rest);
}

// The component for a single tag.
type TagProps = {text: string, onDelete?: () => void}
const Tag: React.FC<TagProps> = ({text, onDelete}) => 
  onDelete === undefined 
    ? <span>{text}</span>
    : <button onClick={onDelete}>{text}</button>;

// Tag editor component:
type TagsEditProps = {reducer: [string[], React.Dispatch<TagAction>]};
export const TagsEditor: React.FC<TagsEditProps> = ({reducer}) => {

  const [regex, setRegex] = useState<RegExp | undefined>(undefined);
  const getRegex = async () => {
    const res = await fetch(env.VITE_API_URL + "/tag/regex");
    if(!res.ok) return; // TODO: Handle Error
    const regexTxt = await res.text();
    setRegex(new RegExp(regexTxt));
  }
  useEffect(() => {getRegex()}, []);

  const [text, setText] = useState("");
  const controlComponent: ChangeEventHandler<HTMLInputElement> = e => {
      e.preventDefault;
      setText(e.currentTarget.value)
    };

  const mkRemove = (i: number) => () => reducer[1]({key: "remove",removeAt: i});

  const keyPress: KeyboardEventHandler<HTMLInputElement> = e => {
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        if (!regex?.test(text)) break; // TODO: show they can't
        reducer[1]({key: "add", toAdd: text});
        setText("");
        break;
      default:
        break;
    }
  };
  return (<div key="taginputcontainer">
    <TagsViewer tags={reducer[0]} makeOnDelete={mkRemove}/>
    <input key="taginput" onChange={controlComponent} value={text} onKeyDown={keyPress}/>
  </div>)
};

// View a list of strings as tags:
type TagViewerProps = {
  tags: string[],
  makeOnDelete?: (i: number) => () => void,
};

export const TagsViewer: React.FC<TagViewerProps> = ({tags,makeOnDelete}) =>  {
  const extra = makeOnDelete ? {display: "inline"} : undefined;
  const showTag = (t: string,i: number) =>
    <Tag key={i} text={t} onDelete={makeOnDelete?.(i)}/>;
  return <div style={extra}>{tags.map(showTag)}</div>
}

