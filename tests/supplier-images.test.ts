import {test} from "node:test";
import assert from "node:assert/strict";
import {supplierImage,productImage,recoveryIds,recoveredImages} from "../lib/supplier-images.ts";
import {summarizeHistory} from "../lib/supplier-overview.ts";
const image="https://s.alicdn.com/test.jpg";
test("only HTTPS supplier CDN images are accepted",()=>{
 assert.equal(supplierImage(image),image);
 for(const invalid of ["https://alicdn.com.evil.example/a.jpg","http://s.alicdn.com/a.jpg","https://user@s.alicdn.com/a.jpg","data:image/png;base64,abc"])assert.equal(supplierImage(invalid),null);
 assert.equal(productImage({image:null,images:[null,image]}),image);
});
test("historical recovery matches exact platform and product link",()=>{
 const data={query:"fixture",products:[{url:"https://www.alibaba.com/product-detail/test",image},{url:"https://evil.example/",image}]};
 const result=recoveredImages(data);
 assert.equal(result?.source,"alibaba");
 assert.deepEqual(result?.images,{"https://www.alibaba.com/product-detail/test":image});
 assert.equal(recoveredImages({products:[]}),null);
});
test("request id parser ignores invalid logs and caps downloads",()=>{
 const ids=Array.from({length:7},(_,i)=>"00000000-0000-0000-0000-00000000000"+i);
 assert.deepEqual(recoveryIds("invalid\n"+ids.map(request_id=>JSON.stringify({request_id})).join("\n")),ids.slice(0,5));
});
test("overview preserves verified image or explicit absence",()=>{
 const row={title:"Fixture",url:"https://www.alibaba.com/test",price:2,currency:"USD",supplier:"Fixture",imageUrl:image};
 const s={source:"alibaba",query:"fixture",observedAt:"2026-01-01T10:00:00Z",rows:[row,{...row,url:"https://www.alibaba.com/test2",imageUrl:"https://evil.example/test"}]};
 const summary=summarizeHistory([s]);
 assert.equal(summary.offers[0].imageUrl,image);assert.equal(summary.offers[1].imageUrl,null);
});
test("JSON log envelopes and nested archived responses are accepted",()=>{
 const id="00000000-0000-0000-0000-000000000001";
 assert.deepEqual(recoveryIds(JSON.stringify({data:{logs:[{requestId:id}]}})),[id]);
 const r=recoveredImages({response:{body:JSON.stringify({query:"fixture",products:[{url:"https://www.alibaba.com/test",image}]})}});
 assert.equal(r?.images["https://www.alibaba.com/test"],image);
});
