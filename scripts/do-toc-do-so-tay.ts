// Measure the real navigation code without opening PDFs or touching progress.
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { matchSpot, type Pair, type Lang } from "../src/components/sotay/model";
import anchors from "../src/components/sotay/anchors.json";

const n=10000;
let total=0;
for(const [book,raw] of Object.entries(anchors)){
  const {pairs,count}=raw as {pairs:[string,number,number,number,number,boolean][];count:number[]};
  const route:Pair[]=pairs.map(([label,p,y,q,z,verified])=>({book,label,jp:{page:p,y},vi:{page:q,y:z},verified}));
  for(const lang of ["jp","vi"] as Lang[]){
    const pages=count[lang==="jp"?0:1]!;
    const dst=count[lang==="jp"?1:0]!;
    const start=performance.now();
    const cold=matchSpot(lang,{page:1,y:0},route,dst);
    assert.ok(cold.spot.page>=1);
    const ready=performance.now();
    let last=0;
    for(let j=0;j<n;j++){
      const position=j*pages/n;
      const page=Math.floor(position)+1;
      const {spot}=matchSpot(lang,{page,y:position%1},route,dst);
      assert.ok(Number.isInteger(spot.page)&&spot.page>=1&&spot.page<=dst);
      assert.ok(spot.y>=0&&spot.y<=1);
      assert.ok(spot.page+spot.y>=last-0.0001,book+" "+lang+" "+page+" moved backwards");
      last=spot.page+spot.y;
    }
    const elapsed=performance.now()-ready;
    console.log(book,lang,"setup ms",(ready-start).toFixed(2),"checks",n,"ms",elapsed.toFixed(2));
    total+=elapsed;
  }
}
console.log("PASS",n*8,"lookups with assertions in",total.toFixed(1),"ms");
