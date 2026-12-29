import {Fragment} from "react";
export function FormattedText({value}:{value:string}){
 return <>{value.split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i} className="font-semibold text-academy-foreground">{part.slice(2,-2)}</strong>:<Fragment key={i}>{part}</Fragment>)}</>;
}
