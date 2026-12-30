export type SheetGesture={x:number;y:number;startedAt:number};
export type SheetMovement="pending"|"drag"|"cancel";

export function sheetMovement(start:SheetGesture,x:number,y:number):SheetMovement{
 const dx=Math.abs(x-start.x),dy=y-start.y;
 if(Math.max(dx,Math.abs(dy))<9)return "pending";
 return dy>0&&dy>dx*1.3?"drag":"cancel";
}

export function shouldDismissSheet(start:SheetGesture,x:number,y:number,endedAt:number){
 const dy=y-start.y,dx=Math.abs(x-start.x);
 const elapsed=Math.max(1,endedAt-start.startedAt);
 return dy>dx*1.3&&(dy>=105||(dy>=52&&dy/elapsed>=0.55));
}
