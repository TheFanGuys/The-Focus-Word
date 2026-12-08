"use strict";
(function(){
  function readerRedirect(address){
    const url=new URL(address);
    if(!/^#\d+\.\d+\.\d+$/.test(url.hash))return null;
    return new URL("reader.html"+url.search+url.hash,url).href;
  }
  if(typeof module==="object"&&module.exports){module.exports={readerRedirect};return}
  function route(){const target=readerRedirect(location.href);if(target)location.replace(target);}
  route();
  addEventListener("hashchange",route);
}());
